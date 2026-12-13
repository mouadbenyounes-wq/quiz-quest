// Moteur du jeu : machine à états + rendu HTML + logique de combat par quizz.

const state = {
  screen: 'menu',       // 'menu' | 'battle' | 'levelup' | 'gameover' | 'victory'
  pendingTimeMode: 'normal', // 'none' | 'normal' (calme) | 'fast'
  pendingMode: 'campaign', // 'campaign' | 'practice'
  pendingEnemyId: ENEMIES[0].id,
  practiceMode: false,
  heroName: '',
  timeMode: 'normal',
  hero: null,
  enemyIndex: 0,
  enemy: null,
  usedQuestions: null,
  currentQuestion: null,
  locked: false,
  lastSelected: null,
  lastAction: null,     // { by: 'hero' | 'enemy', dmg }
  timeLeft: null,
  timerHandle: null,
  stats: { correct: 0, wrong: 0 },
  paused: false,
  pauseView: 'main',  // 'main' | 'settings' | 'levels' | 'quit-confirm'

  // Mode équipe contre équipe
  pendingTeamNames: [...CONFIG.TEAM_DEFAULT_NAMES],
  pendingTeamLevel: 'mix',   // 'petits' | 'grands' | 'mix'
  pendingTeamQuestions: CONFIG.TEAM_QUESTIONS_OPTIONS[1],
  match: null
};

function isPlaying() {
  return state.screen === 'battle' || state.screen === 'teams';
}

// ---------- Mode équipe contre équipe ----------

const TEAM_LEVELS = {
  petits: { label: 'Petits (7-10 ans)', subjects: ['religion_petits'] },
  grands: { label: 'Grands (11-15 ans)', subjects: ['religion_grands'] },
  mix:    { label: 'Tout le monde', subjects: ['religion_petits', 'religion_grands'] }
};
// Couleur de la lanterne selon le niveau de la question
const LEVEL_COLORS = { religion_petits: 0xffd54f, religion_grands: 0x4fc3f7 };

const CHEERS = ['Bravo', 'MachaAllah', 'Excellent', 'Super', 'Bien joué'];
//
// Les équipes jouent à tour de rôle. La lanterne pose une question à l'équipe
// dont c'est le tour : bonne réponse = TEAM_POINTS_CORRECT points. Si elle se
// trompe (ou si le temps est écoulé), l'autre équipe peut voler la question
// pour TEAM_POINTS_STEAL point(s). L'animateur passe à la question suivante
// avec le bouton (ou Entrée / Espace), le temps d'expliquer la réponse.

function newMatch() {
  const names = state.pendingTeamNames.map((n, i) => (n || '').trim() || CONFIG.TEAM_DEFAULT_NAMES[i]);
  state.timeMode = state.pendingTimeMode || 'normal';
  state.match = {
    teams: names.map((name, i) => ({ name, score: 0, correct: 0, color: CONFIG.TEAM_COLORS[i] })),
    level: state.pendingTeamLevel,
    perTeam: state.pendingTeamQuestions,
    turn: 0,               // numéro de la question (0 .. perTeam*2 - 1)
    phase: 'answer',       // 'answer' | 'steal' | 'reveal'
    answering: 0,          // équipe qui répond en ce moment
    disabled: [],          // réponses déjà éliminées (mauvaise réponse avant le vol)
    message: null,         // { type: 'ok' | 'ko' | 'info', text }
    used: new Set()
  };
  state.screen = 'teams';
  state.paused = false;
  if (Scene3D.isReady()) Scene3D.setTeams(state.match.teams);
  startTeamTurn();
}

function pickTeamQuestion() {
  const m = state.match;
  const subjects = TEAM_LEVELS[m.level].subjects;
  let pool = [];
  subjects.forEach((s) => QUESTION_BANKS[s].forEach((q, i) => pool.push({ s, i, q })));
  let fresh = pool.filter((p) => !m.used.has(p.s + ':' + p.i));
  if (!fresh.length) { m.used.clear(); fresh = pool; }
  const pick = fresh[Math.floor(Math.random() * fresh.length)];
  m.used.add(pick.s + ':' + pick.i);
  m.questionSubject = pick.s;
  return pick.q;
}

function startTeamTurn() {
  const m = state.match;
  m.phase = 'answer';
  m.answering = m.turn % 2;
  m.disabled = [];
  m.message = { type: 'info', text: `Au tour de ${m.teams[m.answering].name} ! Un nouveau joueur s'avance 🙋` };
  state.currentQuestion = pickTeamQuestion();
  state.locked = false;
  state.lastSelected = null;
  if (Scene3D.isReady()) {
    Scene3D.setColor(LEVEL_COLORS[m.questionSubject] || 0xffd54f);
    Scene3D.setActiveTeam(m.answering);
    Scene3D.react('talk');
  }
  startTimer();
}

function answerTeam(selectedIndex) {
  const m = state.match;
  if (state.locked || m.phase === 'reveal') return;
  if (m.disabled.includes(selectedIndex)) return;
  clearInterval(state.timerHandle);

  const correct = selectedIndex === state.currentQuestion.answer;
  const team = m.teams[m.answering];
  state.lastSelected = selectedIndex;

  if (correct) {
    const pts = m.phase === 'steal' ? CONFIG.TEAM_POINTS_STEAL : CONFIG.TEAM_POINTS_CORRECT;
    team.score += pts;
    team.correct++;
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    m.message = { type: 'ok', text: `${cheer} ${team.name} ! +${pts} point${pts > 1 ? 's' : ''}` };
    endTeamQuestion();
    SoundEngine.correct();
    if (Scene3D.isReady()) Scene3D.react('happy');
    return;
  }

  SoundEngine.wrong();
  if (Scene3D.isReady()) Scene3D.react('sad');
  const timeout = selectedIndex < 0;

  if (m.phase === 'answer' && CONFIG.TEAM_STEAL) {
    if (!timeout) m.disabled.push(selectedIndex);
    m.phase = 'steal';
    m.answering = 1 - m.answering;
    m.message = {
      type: 'ko',
      text: `${timeout ? 'Temps écoulé' : 'Presque'} ! ${m.teams[m.answering].name}, à vous d'essayer (+${CONFIG.TEAM_POINTS_STEAL})`
    };
    state.lastSelected = null;
    if (Scene3D.isReady()) Scene3D.setActiveTeam(m.answering);
    startTimer();
    return;
  }

  m.message = { type: 'learn', text: `Pas grave, on apprend ensemble !` };
  endTeamQuestion();
}

function endTeamQuestion() {
  const m = state.match;
  m.phase = 'reveal';
  state.locked = true;
  state.timeLeft = null;
  if (Scene3D.isReady()) Scene3D.setActiveTeam(null);
  render();
}

function nextTeamTurn() {
  const m = state.match;
  if (m.phase !== 'reveal') return;
  m.turn++;
  if (m.turn >= m.perTeam * 2) {
    state.screen = 'teamresult';
    SoundEngine.victory();
    if (Scene3D.isReady()) Scene3D.react('finale');
    render();
    return;
  }
  startTeamTurn();
}

function adjustScore(teamIndex, delta) {
  const t = state.match.teams[teamIndex];
  t.score = Math.max(0, t.score + delta);
  render();
}

// ---------- Cycle de jeu ----------

function newGame(heroName, timeMode, mode, enemyId) {
  state.heroName = (heroName || '').trim() || 'Héros';
  state.timeMode = timeMode || 'normal';
  state.hero = {
    maxHp: CONFIG.BASE_HERO_HP,
    hp: CONFIG.BASE_HERO_HP,
    atk: CONFIG.BASE_HERO_ATK,
    streak: 0
  };
  state.stats = { correct: 0, wrong: 0 };
  state.practiceMode = mode === 'practice';
  if (state.practiceMode) {
    const idx = ENEMIES.findIndex((e) => e.id === enemyId);
    state.enemyIndex = idx >= 0 ? idx : 0;
  } else {
    state.enemyIndex = 0;
  }
  startBattle();
}

function startBattle() {
  const def = ENEMIES[state.enemyIndex];
  state.enemy = { ...def, hp: def.hp, maxHp: def.hp };
  state.usedQuestions = new Set();
  state.screen = 'battle';
  state.lastAction = null;
  state.lastSelected = null;
  if (Scene3D.isReady()) Scene3D.setupBattle(def);
  nextQuestion();
}

function nextQuestion() {
  const bank = QUESTION_BANKS[state.enemy.subject];
  if (state.usedQuestions.size >= bank.length) state.usedQuestions.clear();
  let idx;
  do {
    idx = Math.floor(Math.random() * bank.length);
  } while (state.usedQuestions.has(idx));
  state.usedQuestions.add(idx);

  state.currentQuestion = bank[idx];
  state.locked = false;
  state.lastSelected = null;
  state.lastAction = null;
  startTimer();
}

function startTimer() {
  const durations = { none: null, normal: CONFIG.QUESTION_TIME, fast: CONFIG.FAST_QUESTION_TIME };
  state.timeLeft = durations[state.timeMode] || null;
  render();
  runTimerInterval();
}

// Reprend le décompte en cours après une pause, sans réinitialiser timeLeft.
function resumeTimer() {
  render();
  runTimerInterval();
}

function runTimerInterval() {
  clearInterval(state.timerHandle);
  if (state.timeLeft == null || state.paused) return;
  state.timerHandle = setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      clearInterval(state.timerHandle);
      if (state.screen === 'teams') answerTeam(-1);
      else answerQuestion(-1); // temps écoulé = mauvaise réponse
    } else {
      // Ne met à jour que la barre de temps : un render() complet recréerait
      // la bulle de dialogue à chaque seconde et relancerait son animation
      // d'apparition (effet de clignotement indésirable).
      updateTimerBarOnly();
    }
  }, 1000);
}

function updateTimerBarOnly() {
  const fill = document.querySelector('.timer-fill');
  const secs = document.querySelector('.timer-secs');
  if (secs) secs.textContent = state.timeLeft;
  if (!fill) return;
  const maxTime = state.timeMode === 'fast' ? CONFIG.FAST_QUESTION_TIME : CONFIG.QUESTION_TIME;
  fill.style.width = (state.timeLeft / maxTime) * 100 + '%';
}

function answerQuestion(selectedIndex) {
  if (state.locked || state.screen !== 'battle') return;
  state.locked = true;
  clearInterval(state.timerHandle);

  const correct = selectedIndex === state.currentQuestion.answer;
  state.lastSelected = selectedIndex;

  if (correct) {
    state.stats.correct++;
    state.hero.streak++;
    const multiplier = 1 + Math.min(state.hero.streak * CONFIG.STREAK_BONUS_PER_HIT, CONFIG.STREAK_BONUS_MAX);
    const dmg = Math.round(state.hero.atk * multiplier);
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
    state.lastAction = { by: 'hero', dmg };
    SoundEngine.correct();
    Scene3D.attack('hero');
  } else {
    state.stats.wrong++;
    state.hero.streak = 0;
    const dmg = state.enemy.atk;
    state.hero.hp = Math.max(0, state.hero.hp - dmg);
    state.lastAction = { by: 'enemy', dmg };
    SoundEngine.wrong();
    Scene3D.attack('enemy');
  }

  if (state.enemy.hp <= 0) {
    setTimeout(() => Scene3D.defeat('enemy'), 250);
  } else if (state.hero.hp <= 0) {
    setTimeout(() => Scene3D.defeat('hero'), 250);
  }

  render();

  setTimeout(() => {
    if (state.enemy.hp <= 0) {
      onEnemyDefeated();
    } else if (state.hero.hp <= 0) {
      onHeroDefeated();
    } else {
      nextQuestion();
    }
  }, 1400);
}

function onEnemyDefeated() {
  if (!state.practiceMode) saveBestProgress(state.enemyIndex + 1);
  if (state.practiceMode || state.enemyIndex + 1 >= ENEMIES.length) {
    state.screen = 'victory';
    SoundEngine.victory();
    render();
  } else {
    state.screen = 'levelup';
    SoundEngine.levelUp();
    render();
  }
}

function applyLevelUp() {
  state.hero.maxHp += CONFIG.LEVEL_UP_HP_BONUS;
  state.hero.atk += CONFIG.LEVEL_UP_ATK_BONUS;
  state.hero.hp = state.hero.maxHp;
  state.enemyIndex++;
  startBattle();
}

function onHeroDefeated() {
  if (!state.practiceMode) saveBestProgress(state.enemyIndex);
  state.screen = 'gameover';
  SoundEngine.defeat();
  render();
}

function saveBestProgress(n) {
  const best = Number(localStorage.getItem('quizquest_best') || 0);
  if (n > best) localStorage.setItem('quizquest_best', String(n));
}

function retryRun() {
  if (!state.practiceMode) state.enemyIndex = 0;
  state.hero = {
    maxHp: CONFIG.BASE_HERO_HP,
    hp: CONFIG.BASE_HERO_HP,
    atk: CONFIG.BASE_HERO_ATK,
    streak: 0
  };
  state.stats = { correct: 0, wrong: 0 };
  startBattle();
}

function resumeRun() {
  const best = Number(localStorage.getItem('quizquest_best') || 0);
  const idx = Math.min(best, ENEMIES.length - 1);
  const nameInput = document.getElementById('hero-name-input');
  state.heroName = ((nameInput && nameInput.value) || '').trim() || 'Héros';
  state.timeMode = state.pendingTimeMode || 'normal';
  state.practiceMode = false;
  const maxHp = CONFIG.BASE_HERO_HP + idx * CONFIG.LEVEL_UP_HP_BONUS;
  state.hero = {
    maxHp,
    hp: maxHp,
    atk: CONFIG.BASE_HERO_ATK + idx * CONFIG.LEVEL_UP_ATK_BONUS,
    streak: 0
  };
  state.stats = { correct: 0, wrong: 0 };
  state.enemyIndex = idx;
  startBattle();
}

function backToMenu() {
  clearInterval(state.timerHandle);
  state.paused = false;
  state.screen = 'menu';
  render();
}

// ---------- Menu pause (en combat) ----------

function togglePause() {
  if (!isPlaying()) return;
  state.paused = !state.paused;
  if (state.paused) {
    state.pauseView = 'main';
    clearInterval(state.timerHandle);
    render();
  } else {
    resumeTimer();
  }
}

function selectLevel(idx) {
  if (idx === state.enemyIndex) {
    state.paused = false;
    resumeTimer();
    return;
  }
  state.enemyIndex = idx;
  state.paused = false;
  startBattle();
}

function quitToMenu() {
  state.paused = false;
  backToMenu();
}

// ---------- Rendu ----------

function render() {
  if (Scene3D.isAvailable() && Scene3D.isReady()) {
    if (isPlaying() || state.screen === 'teamresult') Scene3D.show();
    else Scene3D.hide();
  }

  const app = document.getElementById('app');
  switch (state.screen) {
    case 'menu': app.innerHTML = renderMenu(); break;
    case 'battle': app.innerHTML = renderBattle() + renderPauseOverlay(); break;
    case 'levelup': app.innerHTML = renderLevelUp(); break;
    case 'gameover': app.innerHTML = renderGameOver(); break;
    case 'victory': app.innerHTML = renderVictory(); break;
    case 'teams': app.innerHTML = renderTeams() + renderPauseOverlay(); break;
    case 'teamresult': app.innerHTML = renderTeamResult(); break;
  }
}

function renderMenu() {
  const timeMode = state.pendingTimeMode || 'normal';
  const level = state.pendingTeamLevel;
  const perTeam = state.pendingTeamQuestions;

  const toggle = (action, attr, value, current, label) =>
    `<button data-action="${action}" data-${attr}="${value}" class="menu-toggle-btn ${String(current) === String(value) ? 'active' : ''}">${label}</button>`;

  return `
  <div class="screen menu-screen">
    <div class="menu-header">
      <h1 class="title">🏮 Quiz Quest</h1>
      <p class="subtitle">Équipe contre équipe : la lanterne pose les questions !</p>
    </div>

    <div class="menu-panel">
      <div class="team-name-row">
        ${state.pendingTeamNames.map((n, i) => `
          <label class="field team-name-field" style="--team-color:${CONFIG.TEAM_COLORS[i]}">
            Équipe ${i + 1}
            <input data-bind="team-name" data-team="${i}" type="text" maxlength="18" value="${escapeHtml(n)}">
          </label>`).join('')}
      </div>

      <div class="time-mode-select">
        <p class="field-label">Niveau des questions</p>
        <div class="menu-toggle-row">
          ${Object.entries(TEAM_LEVELS).map(([k, l]) => toggle('select-level', 'level', k, level, l.label)).join('')}
        </div>
      </div>

      <div class="time-mode-select">
        <p class="field-label">Questions par équipe</p>
        <div class="menu-toggle-row">
          ${CONFIG.TEAM_QUESTIONS_OPTIONS.map((n) => toggle('select-team-questions', 'count', n, perTeam, n)).join('')}
        </div>
      </div>

      <div class="time-mode-select">
        <p class="field-label">Temps pour répondre</p>
        <div class="menu-toggle-row">
          ${toggle('select-time-mode', 'mode', 'none', timeMode, 'Sans chrono')}
          ${toggle('select-time-mode', 'mode', 'normal', timeMode, `Calme (${CONFIG.QUESTION_TIME}s)`)}
          ${toggle('select-time-mode', 'mode', 'fast', timeMode, `Rapide (${CONFIG.FAST_QUESTION_TIME}s)`)}
        </div>
      </div>

      <button class="menu-primary-btn" data-action="start-match">Lancer le match</button>

      <p class="menu-rules">
        Chaque équipe répond à tour de rôle, avec un nouveau joueur à chaque question.
        Bonne réponse : +${CONFIG.TEAM_POINTS_CORRECT}. En cas d'erreur, l'autre équipe peut tenter sa chance (+${CONFIG.TEAM_POINTS_STEAL}).
        On ne perd jamais de points. Touches 1 à 4 pour répondre, Entrée pour continuer.
      </p>
    </div>
  </div>`;
}

function renderTeams() {
  const m = state.match;
  const q = state.currentQuestion;
  const total = m.perTeam * 2;
  const maxTime = state.timeMode === 'fast' ? CONFIG.FAST_QUESTION_TIME : CONFIG.QUESTION_TIME;
  const revealed = m.phase === 'reveal';

  const teamCard = (t, i) => {
    const active = !revealed && m.answering === i;
    return `
    <div class="team-card ${active ? 'active' : ''}" style="--team-color:${t.color}">
      <div class="team-card-name">${escapeHtml(t.name)}</div>
      <div class="team-card-score">${t.score}</div>
      <div class="team-card-adjust">
        <button data-action="adjust-score" data-team="${i}" data-delta="-1" aria-label="Retirer un point">−</button>
        <button data-action="adjust-score" data-team="${i}" data-delta="1" aria-label="Ajouter un point">+</button>
      </div>
      ${active ? `<div class="team-card-turn">${m.phase === 'steal' ? 'À vous d\'essayer !' : 'À vous !'}</div>` : ''}
    </div>`;
  };

  const choicesHtml = q.choices.map((c, i) => {
    let cls = 'choice-btn';
    const off = m.disabled.includes(i);
    if (off) cls += ' wrong';
    if (revealed) {
      if (i === q.answer) cls += ' correct';
      else if (i === state.lastSelected) cls += ' wrong';
      else cls += ' faded';
    }
    return `<button class="${cls}" data-action="team-answer" data-index="${i}" ${revealed || off ? 'disabled' : ''}>
      <span class="choice-key">${i + 1}</span>${escapeHtml(c)}
    </button>`;
  }).join('');

  const timerHtml = state.timeLeft != null && !revealed
    ? `<div class="team-timer"><div class="timer-bar"><div class="timer-fill" style="width:${(state.timeLeft / maxTime) * 100}%"></div></div><span class="timer-secs">${state.timeLeft}</span></div>`
    : '';

  const explain = revealed
    ? `<div class="team-explain">✅ Réponse : <strong>${escapeHtml(q.choices[q.answer])}</strong>${q.explain ? `<br><span>${escapeHtml(q.explain)}</span>` : ''}</div>`
    : '';

  return `
  <div class="screen team-screen">
    <button class="pause-btn" data-action="toggle-pause" aria-label="Menu pause">☰</button>
    <div class="team-top">
      ${teamCard(m.teams[0], 0)}
      <div class="team-center">
        <div class="progress-tag">Question ${m.turn + 1} / ${total}</div>
        <div class="speech-bubble team-question">${escapeHtml(q.question)}</div>
      </div>
      ${teamCard(m.teams[1], 1)}
    </div>

    <div class="team-bottom">
      <div class="team-message team-message-${m.message.type}">${escapeHtml(m.message.text)}</div>
      ${explain}
      ${timerHtml}
      <div class="choices-grid">${choicesHtml}</div>
      ${revealed ? `<button class="btn-primary team-next" data-action="next-turn">${m.turn + 1 >= total ? 'Voir les résultats 🏆' : 'Question suivante ▶'}</button>` : ''}
    </div>
  </div>`;
}

function renderTeamResult() {
  const [a, b] = state.match.teams;
  const tie = a.score === b.score;
  const winner = a.score > b.score ? a : b;
  const title = tie ? '🤝 Égalité parfaite !' : `🏆 ${escapeHtml(winner.name)} gagne !`;
  return `
  <div class="screen end-screen victory-screen team-result">
    <h2>${title}</h2>
    <div class="team-result-scores">
      ${[a, b].map((t) => `
        <div class="team-card" style="--team-color:${t.color}">
          <div class="team-card-name">${escapeHtml(t.name)}</div>
          <div class="team-card-score">${t.score}</div>
          <div class="team-card-sub">${t.correct} bonne${t.correct > 1 ? 's' : ''} réponse${t.correct > 1 ? 's' : ''}</div>
        </div>`).join('')}
    </div>
    <p class="team-result-msg">MachaAllah, bravo à tous les participants ! Chacun a appris quelque chose aujourd'hui 🌙</p>
    <div class="btn-row">
      <button class="btn-primary" data-action="start-match">Revanche</button>
      <button class="btn-secondary" data-action="to-menu">Menu</button>
    </div>
  </div>`;
}

function renderBattle() {
  const { hero, enemy, currentQuestion } = state;
  const use3D = Scene3D.isAvailable() && Scene3D.isReady();
  const heroPct = Math.max(0, (hero.hp / hero.maxHp) * 100);
  const enemyPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);

  const maxTime = state.timeMode === 'fast' ? CONFIG.FAST_QUESTION_TIME : CONFIG.QUESTION_TIME;
  const timerHtml = state.timeLeft != null
    ? `<div class="timer-bar"><div class="timer-fill" style="width:${(state.timeLeft / maxTime) * 100}%"></div></div>`
    : '';

  const choicesHtml = currentQuestion.choices.map((c, i) => {
    let cls = 'choice-btn';
    if (state.locked) {
      if (i === currentQuestion.answer) cls += ' correct';
      else if (i === state.lastSelected) cls += ' wrong';
    }
    return `<button class="${cls}" data-action="answer" data-index="${i}" ${state.locked ? 'disabled' : ''}>
      <span class="choice-key">${i + 1}</span>${escapeHtml(c)}
    </button>`;
  }).join('');

  const dmgFloatHero = state.lastAction && state.lastAction.by === 'enemy'
    ? `<div class="dmg-float">-${state.lastAction.dmg}</div>` : '';
  const dmgFloatEnemy = state.lastAction && state.lastAction.by === 'hero'
    ? `<div class="dmg-float">-${state.lastAction.dmg}</div>` : '';

  return `
  <div class="screen battle-screen ${use3D ? 'battle-screen-3d' : ''}">
    <button class="pause-btn" data-action="toggle-pause" aria-label="Menu pause">☰</button>
    <div class="hud-top">
      <div class="progress-tag">Lanterne ${state.enemyIndex + 1} / ${ENEMIES.length} · Matière : ${SUBJECT_LABELS[enemy.subject]}</div>

      <div class="combatant enemy-combatant enemy-hud
        ${state.lastAction && state.lastAction.by === 'hero' ? 'shake' : ''}
        ${state.lastAction && state.lastAction.by === 'enemy' ? 'attack-lunge-down' : ''}">
        <div class="speech-bubble">${escapeHtml(currentQuestion.question)}</div>
        <div class="sprite-wrap">
          <div class="sprite enemy-sprite ${enemy.hp <= 0 ? 'defeated' : ''}">🏮</div>
          ${dmgFloatEnemy}
        </div>
        <div class="enemy-bar-wrap">
          <div class="name-tag">${escapeHtml(enemy.name)} <span class="difficulty-tag">${enemy.difficulty}</span></div>
          <div class="hp-bar"><div class="hp-fill enemy-hp" style="width:${enemyPct}%"></div></div>
          <div class="hp-text">${enemy.hp} / ${enemy.maxHp} PV</div>
        </div>
      </div>
    </div>

    <div class="hud-bottom">
      <div class="combatant hero-combatant hero-hud
        ${state.lastAction && state.lastAction.by === 'enemy' ? 'shake' : ''}
        ${state.lastAction && state.lastAction.by === 'hero' ? 'attack-lunge-up' : ''}">
        <div class="sprite-wrap">
          <div class="sprite hero-sprite ${hero.hp <= 0 ? 'defeated' : ''}">📚</div>
          ${dmgFloatHero}
        </div>
        <div class="hero-bar-wrap">
          <div class="name-tag">${escapeHtml(state.heroName)} ${hero.streak > 1 ? `<span class="streak-tag">🔥 x${hero.streak}</span>` : ''}</div>
          <div class="hp-bar"><div class="hp-fill hero-hp" style="width:${heroPct}%"></div></div>
          <div class="hp-text">${hero.hp} / ${hero.maxHp} PV</div>
        </div>
      </div>

      ${timerHtml}

      <div class="choices-grid">${choicesHtml}</div>
    </div>
  </div>`;
}

function renderPauseOverlay() {
  if (!state.paused) return '';
  let panel;
  if (state.pauseView === 'settings') panel = renderPauseSettings();
  else if (state.pauseView === 'levels') panel = renderPauseLevels();
  else if (state.pauseView === 'quit-confirm') panel = renderPauseQuitConfirm();
  else panel = renderPauseMain();
  return `<div class="pause-overlay">${panel}</div>`;
}

function renderPauseMain() {
  return `
  <div class="pause-panel">
    <h2>⏸ Pause</h2>
    <div class="pause-menu-list">
      <button class="btn-primary" data-action="toggle-pause">▶️ Reprendre</button>
      <button class="btn-secondary" data-action="pause-nav" data-view="settings">⚙️ Paramètres</button>
      ${state.screen === 'battle' ? `<button class="btn-secondary" data-action="pause-nav" data-view="levels">🗺️ Changer de niveau</button>` : ''}
      <button class="btn-secondary pause-lang-btn" data-action="noop">🌐 Langue <span class="soon-badge">Bientôt</span></button>
      <button class="btn-secondary" data-action="pause-nav" data-view="quit-confirm">🚪 Quitter la partie</button>
    </div>
  </div>`;
}

function renderPauseSettings() {
  const timeMode = state.timeMode || 'normal';
  return `
  <div class="pause-panel">
    <h2>⚙️ Paramètres</h2>
    <div class="time-mode-select">
      <p class="field-label">Mode de temps</p>
      <div class="btn-row">
        <button data-action="pause-select-time-mode" data-mode="none" class="mode-btn ${timeMode === 'none' ? 'active' : ''}">Sans chrono</button>
        <button data-action="pause-select-time-mode" data-mode="normal" class="mode-btn ${timeMode === 'normal' ? 'active' : ''}">Normal (${CONFIG.QUESTION_TIME}s)</button>
        <button data-action="pause-select-time-mode" data-mode="fast" class="mode-btn ${timeMode === 'fast' ? 'active' : ''}">Rapide (${CONFIG.FAST_QUESTION_TIME}s)</button>
      </div>
    </div>
    <div class="time-mode-select">
      <p class="field-label">Son</p>
      <button class="btn-secondary" data-action="pause-toggle-sound">${SoundEngine.isMuted() ? '🔇 Son coupé' : '🔊 Son activé'}</button>
    </div>
    <button class="btn-secondary" data-action="pause-nav" data-view="main">← Retour</button>
  </div>`;
}

function renderPauseLevels() {
  return `
  <div class="pause-panel">
    <h2>🗺️ Changer de niveau</h2>
    <div class="pause-level-list">
      ${ENEMIES.map((e, i) => `
        <button class="level-btn ${i === state.enemyIndex ? 'active' : ''}" data-action="pause-select-level" data-enemy-index="${i}">
          <span class="subject-emoji">${e.emoji}</span>
          <span class="subject-name">${escapeHtml(e.name)} — ${SUBJECT_LABELS[e.subject]}</span>
          <span class="difficulty-tag">${e.difficulty}</span>
        </button>
      `).join('')}
    </div>
    <button class="btn-secondary" data-action="pause-nav" data-view="main">← Retour</button>
  </div>`;
}

function renderPauseQuitConfirm() {
  return `
  <div class="pause-panel">
    <h2>🚪 Quitter la partie ?</h2>
    <p class="pause-warning">${state.screen === 'teams' ? 'Les scores du match en cours seront perdus.' : 'Ta progression dans ce combat en cours sera perdue.'}</p>
    <div class="btn-row">
      <button class="btn-primary" data-action="pause-quit">Oui, quitter</button>
      <button class="btn-secondary" data-action="pause-nav" data-view="main">Annuler</button>
    </div>
  </div>`;
}

function renderLevelUp() {
  const defeated = ENEMIES[state.enemyIndex];
  return `
  <div class="screen levelup-screen">
    <h2>🏮 ${escapeHtml(defeated.name)} : défi réussi !</h2>
    <p>Ton savoir a illuminé la lanterne. Tu progresses !</p>
    <ul class="levelup-list">
      <li>+${CONFIG.LEVEL_UP_HP_BONUS} PV max</li>
      <li>+${CONFIG.LEVEL_UP_ATK_BONUS} Attaque</li>
      <li>PV entièrement restaurés</li>
    </ul>
    <button class="btn-primary" data-action="continue-levelup">Continuer</button>
  </div>`;
}

function renderGameOver() {
  const total = state.stats.correct + state.stats.wrong;
  const acc = total ? Math.round((state.stats.correct / total) * 100) : 0;
  const enemy = ENEMIES[state.enemyIndex];
  return `
  <div class="screen end-screen">
    <h2>🌙 Pas cette fois...</h2>
    <p>La ${escapeHtml(enemy.name)} t'attend pour un nouvel essai.</p>
    <div class="stats-box">
      <p>Bonnes réponses : ${state.stats.correct}</p>
      <p>Mauvaises réponses : ${state.stats.wrong}</p>
      <p>Précision : ${acc}%</p>
    </div>
    <div class="btn-row">
      <button class="btn-primary" data-action="retry">Réessayer</button>
      <button class="btn-secondary" data-action="to-menu">Menu</button>
    </div>
  </div>`;
}

function renderVictory() {
  const total = state.stats.correct + state.stats.wrong;
  const acc = total ? Math.round((state.stats.correct / total) * 100) : 0;
  const message = state.practiceMode
    ? `${escapeHtml(state.heroName)}, tu as relevé le défi grâce à ton savoir !`
    : `${escapeHtml(state.heroName)}, tu as illuminé toutes les lanternes grâce à ton savoir !`;
  return `
  <div class="screen end-screen victory-screen">
    <h2>🏆 Victoire !</h2>
    <p>${message}</p>
    <div class="stats-box">
      <p>Bonnes réponses : ${state.stats.correct}</p>
      <p>Mauvaises réponses : ${state.stats.wrong}</p>
      <p>Précision : ${acc}%</p>
    </div>
    <div class="btn-row">
      <button class="btn-primary" data-action="to-menu">Rejouer</button>
    </div>
  </div>`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Actions ----------

function handleAction(action, data) {
  if (action !== 'answer' && action !== 'team-answer') SoundEngine.click();
  switch (action) {
    case 'start-game': {
      const nameInput = document.getElementById('hero-name-input');
      newGame(nameInput ? nameInput.value : '', state.pendingTimeMode || 'normal', state.pendingMode || 'campaign', state.pendingEnemyId);
      break;
    }
    case 'resume-game':
      resumeRun();
      break;
    case 'select-time-mode':
      state.pendingTimeMode = data.mode;
      render();
      break;
    case 'select-mode':
      state.pendingMode = data.mode;
      render();
      break;
    case 'select-subject':
      state.pendingEnemyId = data.enemyId;
      render();
      break;
    case 'answer':
      answerQuestion(Number(data.index));
      break;
    case 'start-match':
      newMatch();
      break;
    case 'select-level':
      state.pendingTeamLevel = data.level;
      render();
      break;
    case 'select-team-questions':
      state.pendingTeamQuestions = Number(data.count);
      render();
      break;
    case 'team-answer':
      answerTeam(Number(data.index));
      break;
    case 'next-turn':
      nextTeamTurn();
      break;
    case 'adjust-score':
      adjustScore(Number(data.team), Number(data.delta));
      break;
    case 'continue-levelup':
      applyLevelUp();
      break;
    case 'retry':
      retryRun();
      break;
    case 'to-menu':
      backToMenu();
      break;
    case 'toggle-pause':
      togglePause();
      break;
    case 'pause-nav':
      state.pauseView = data.view;
      render();
      break;
    case 'pause-select-time-mode':
      state.timeMode = data.mode;
      state.timeLeft = data.mode === 'none' ? null : (data.mode === 'fast' ? CONFIG.FAST_QUESTION_TIME : CONFIG.QUESTION_TIME);
      render();
      break;
    case 'pause-toggle-sound':
      SoundEngine.toggleMute();
      updateMuteBtn();
      render();
      break;
    case 'pause-select-level':
      selectLevel(Number(data.enemyIndex));
      break;
    case 'pause-quit':
      quitToMenu();
      break;
    case 'noop':
      break;
  }
}

const muteBtn = document.getElementById('mute-toggle');
function updateMuteBtn() {
  muteBtn.textContent = SoundEngine.isMuted() ? '🔇' : '🔊';
}
muteBtn.addEventListener('click', () => {
  SoundEngine.toggleMute();
  updateMuteBtn();
  if (!SoundEngine.isMuted()) SoundEngine.click();
});
updateMuteBtn();

document.getElementById('app').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  handleAction(btn.dataset.action, btn.dataset);
});

document.getElementById('app').addEventListener('input', (e) => {
  if (e.target.dataset.bind === 'team-name') {
    state.pendingTeamNames[Number(e.target.dataset.team)] = e.target.value;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape' && isPlaying()) {
    togglePause();
    return;
  }
  if (state.screen === 'teams' && !state.paused) {
    if ((e.key === 'Enter' || e.key === ' ') && state.match.phase === 'reveal') {
      e.preventDefault();
      nextTeamTurn();
      return;
    }
    const k = ['1', '2', '3', '4'].indexOf(e.key);
    if (k !== -1 && state.currentQuestion.choices[k] !== undefined) answerTeam(k);
    return;
  }
  if (state.screen !== 'battle' || state.locked || state.paused || !state.currentQuestion) return;
  const idx = ['1', '2', '3', '4'].indexOf(e.key);
  if (idx !== -1 && state.currentQuestion.choices[idx] !== undefined) {
    answerQuestion(idx);
  }
});

render();

if (Scene3D.isAvailable()) {
  Scene3D.init(document.getElementById('scene3d-root')).then((ok) => {
    if (ok && state.screen === 'battle') Scene3D.setupBattle(state.enemy);
    if (ok && state.match && isPlaying()) Scene3D.setTeams(state.match.teams);
    render();
  });
}
