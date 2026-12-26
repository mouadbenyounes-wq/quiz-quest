// Moteur de Quiz Quest : match équipe contre équipe, animé par la Lanterne du Savoir.
//
// Un match enchaîne plusieurs manches (voir ROUNDS). Les équipes répondent à
// tour de rôle, avec un nouveau joueur à chaque question ; si une équipe se
// trompe, l'autre peut tenter sa chance. On ne perd jamais de points, et
// chaque bonne réponse allume une lanterne de la salle (objectif commun).
//
// La fenêtre principale (sur le vidéoprojecteur) envoie son état à la vue
// animateur (presenter.html) via BroadcastChannel, et en reçoit des commandes.

const SETUP_KEY = 'quizquest_setup_v2';
const CUSTOM_KEY = 'quizquest_custom_v1';
const MATCH_KEY = 'quizquest_match_v1';   // match en cours, pour le reprendre après un rechargement
const SEEN_KEY = 'quizquest_seen_v1';     // questions déjà posées, pour varier d'un match à l'autre

const LEVELS = { petits: 'Petits (7-10 ans)', grands: 'Grands (11-15 ans)', mix: 'Mélange' };

// « hidden » : banque d'un thème caché, absente de l'éditeur « Mes questions ».
const BANK_INFO = {
  ramadan:         { label: 'Normal : Questions', type: 'choix' },
  ramadan_vf:      { label: 'Normal : Vrai ou Faux', type: 'vf' },
  ramadan_qsj:     { label: 'Normal : Qui suis-je ?', type: 'qsj' },
  ramadan_dur:     { label: 'Difficile : Questions', type: 'choix' },
  ramadan_dur_vf:  { label: 'Difficile : Vrai ou Faux', type: 'vf' },
  ramadan_dur_qsj: { label: 'Difficile : Qui suis-je ?', type: 'qsj' },
  petits:    { label: 'Petits (7-10 ans)', type: 'choix', hidden: true },
  grands:    { label: 'Grands (11-15 ans)', type: 'choix', hidden: true },
  vraifaux:  { label: 'Vrai ou Faux', type: 'vf', hidden: true },
  quisuisje: { label: 'Qui suis-je ?', type: 'qsj', hidden: true },
  youssouf:     { label: 'Youssouf', type: 'choix', hidden: true },
  youssouf_vf:  { label: 'Youssouf : Vrai ou Faux', type: 'vf', hidden: true },
  youssouf_qsj: { label: 'Youssouf : Qui suis-je ?', type: 'qsj', hidden: true }
};

// Thème du match. « banks » remplace les banques habituelles ; avec « levels »,
// le thème garde les niveaux Petits / Grands (sinon il n'a qu'un seul niveau).
// « hidden » : thème gardé dans les fichiers mais absent du menu. Pour le
// remettre, il suffit d'enlever « hidden: true ».
const THEMES = {
  ramadan: {
    label: '🌙 Ramadan normal',
    hint: "Le Ramadan, le jeûne et le Coran, d'après le Coran et des hadiths authentiques.",
    banks: { vraifaux: 'ramadan_vf', quisuisje: 'ramadan_qsj', player: 'ramadan', level: 'ramadan' }
  },
  ramadan_dur: {
    label: '🔥 Ramadan difficile',
    hint: 'Pour ceux qui connaissent déjà bien le Ramadan. Mêmes sources : le Coran et des hadiths authentiques.',
    banks: { vraifaux: 'ramadan_dur_vf', quisuisje: 'ramadan_dur_qsj', player: 'ramadan_dur', level: 'ramadan_dur' }
  },
  general:  { label: '🕌 Religion (général)', hidden: true },
  youssouf: {
    label: '⭐ Histoire de Youssouf',
    hidden: true,
    story: true, // chaque manche suit l'ordre des questions dans le fichier
    hint: "Niveau moyen à difficile, pour adolescents. Uniquement d'après le Coran : les questions suivent l'ordre de l'histoire, avec le verset après chaque réponse.",
    banks: { vraifaux: 'youssouf_vf', quisuisje: 'youssouf_qsj', player: 'youssouf', level: 'youssouf' }
  }
};

// Seuls certains thèmes cachés ont encore des questions par âge.
const hasLevels = (theme) => !THEMES[theme].banks || !!THEMES[theme].levels;

// bank : 'player' = niveau du joueur qui répond, 'level' = niveau choisi au menu, sinon une banque précise.
// Lanterne dessinée (assets/fanous.svg), à insérer dans le HTML comme un emoji
const FANOUS = '<i class="fanous"></i>';
const ROUNDS = {
  classique: {
    title: 'Questions', icon: FANOUS, kind: 'turns', bank: 'player', color: 0xffd54f,
    count: (s) => s.perTeam * s.teams.length, points: () => CONFIG.TEAM_POINTS_CORRECT, steal: () => CONFIG.TEAM_POINTS_STEAL,
    rules: () => `Chaque équipe répond à tour de rôle. Bonne réponse : +${CONFIG.TEAM_POINTS_CORRECT}. En cas d'erreur, l'équipe suivante peut tenter sa chance : +${CONFIG.TEAM_POINTS_STEAL}.`,
    rulesDe: () => `Jede Mannschaft antwortet der Reihe nach. Richtige Antwort: +${CONFIG.TEAM_POINTS_CORRECT}. Bei einem Fehler darf die nächste Mannschaft es versuchen: +${CONFIG.TEAM_POINTS_STEAL}.`
  },
  vraifaux: {
    title: 'Vrai ou Faux', icon: '⚖️', kind: 'turns', bank: 'vraifaux', color: 0x81c784, timeFactor: 0.5,
    count: (s) => CONFIG.ROUND_VF_PER_TEAM * s.teams.length, points: () => 1, steal: () => 0,
    rules: () => 'La lanterne dit une phrase : vrai ou faux ? Réponds vite ! Bonne réponse : +1.',
    rulesDe: () => 'Die Laterne sagt einen Satz: richtig oder falsch? Antworte schnell! Richtige Antwort: +1.'
  },
  quisuisje: {
    title: 'Qui suis-je ?', icon: '❓', kind: 'turns', bank: 'quisuisje', color: 0xba68c8, timeFactor: 1.5,
    count: (s) => CONFIG.ROUND_QSJ_PER_TEAM * s.teams.length, points: (m) => Math.max(1, 4 - m.cluesShown), steal: () => 1,
    rules: () => "Les indices apparaissent un par un (touche I). Trouvé avec 1 indice : +3, avec 2 : +2, avec 3 : +1. Vous pouvez répondre quand vous voulez !",
    rulesDe: () => 'Die Hinweise erscheinen einer nach dem anderen. Mit 1 Hinweis gefunden: +3, mit 2: +2, mit 3: +1. Ihr dürft antworten, wann ihr wollt!'
  },
  buzzer: {
    title: 'Buzzer', icon: '🔔', kind: 'buzzer', bank: 'level', color: 0x4fc3f7,
    count: () => CONFIG.ROUND_BUZZER_QUESTIONS, points: () => CONFIG.TEAM_POINTS_CORRECT, steal: () => CONFIG.TEAM_POINTS_STEAL,
    rules: (m) => `Un joueur de chaque équipe s'avance. La première équipe qui buzze répond ! ${m.teams.map((t, i) => `Touche ${CONFIG.BUZZER_KEYS[i].toUpperCase()} pour ${t.name}`).join(', ')} (ou cliquez sur la carte de l'équipe).`,
    rulesDe: (m) => `Ein Spieler jeder Mannschaft tritt vor. Die Mannschaft, die zuerst buzzert, antwortet! ${m.teams.map((t, i) => `Taste ${CONFIG.BUZZER_KEYS[i].toUpperCase()} für ${t.name}`).join(', ')}.`
  },
  finale: {
    title: 'Question finale', icon: '⭐', kind: 'turns', bank: 'player', color: 0xffb74d,
    count: (s) => s.teams.length, points: () => CONFIG.TEAM_POINTS_CORRECT * 2, steal: () => CONFIG.TEAM_POINTS_STEAL * 2,
    rules: () => `Une dernière question pour chaque équipe, et les points comptent double : +${CONFIG.TEAM_POINTS_CORRECT * 2} !`,
    rulesDe: () => `Eine letzte Frage für jede Mannschaft, und die Punkte zählen doppelt: +${CONFIG.TEAM_POINTS_CORRECT * 2}!`
  }
};
const OPTIONAL_ROUNDS = ['vraifaux', 'quisuisje', 'buzzer', 'finale'];

const CHEERS = ['Bravo', 'MachaAllah', 'Excellent', 'Super', 'Bien joué'];

// Couleurs des équipes (config.js) : nom par défaut « Équipe Bleue »…
const colorInfo = (hex) => CONFIG.TEAM_COLORS.find((c) => c.hex === hex) || CONFIG.TEAM_COLORS[0];
const teamDefaultName = (hex) => `Équipe ${colorInfo(hex).name}`;
// Première couleur qu'aucune autre équipe n'a prise.
const freeColor = (teams) => (CONFIG.TEAM_COLORS.find((c) => !teams.some((t) => t.color === c.hex)) || CONFIG.TEAM_COLORS[0]).hex;
function newTeam(teams) {
  const color = freeColor(teams);
  return { name: teamDefaultName(color), color, players: [] };
}

function defaultSetup() {
  const teams = [];
  teams.push(newTeam(teams));
  teams.push(newTeam(teams));
  return {
    teams,
    theme: 'ramadan',
    level: 'mix',
    perTeam: CONFIG.TEAM_QUESTIONS_OPTIONS[1],
    timeMode: 'normal',
    characters: ['garcon', 'fille'],   // participants sur la scène : gauche, droite
    challenges: true,                  // roue des challenges après une mauvaise réponse
    lang: 'fr',                        // 'de' : traduction allemande écrite sous le français
    rounds: { vraifaux: true, quisuisje: true, buzzer: true, finale: true }
  };
}

function loadSetup() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETUP_KEY));
    if (saved && saved.teams && saved.teams.length >= 2 && saved.teams.length <= CONFIG.MAX_TEAMS) {
      const d = defaultSetup();
      // anciens réglages sans couleur : bleu, orange, puis les suivantes
      const teams = [];
      saved.teams.forEach((t) => {
        const ok = CONFIG.TEAM_COLORS.some((c) => c.hex === t.color) && !teams.some((u) => u.color === t.color);
        teams.push({ ...t, color: ok ? t.color : freeColor(teams), players: t.players || [] });
      });
      saved.teams = teams;
      const okKinds = Array.isArray(saved.characters) && saved.characters.length === 2 && saved.characters.every((k) => k === 'fille' || k === 'garcon');
      if (!okKinds) saved.characters = d.characters;
      return { ...d, ...saved, theme: THEMES[saved.theme] && !THEMES[saved.theme].hidden ? saved.theme : d.theme, rounds: { ...d.rounds, ...saved.rounds } };
    }
  } catch (e) { /* réglages illisibles : on repart des valeurs par défaut */ }
  return defaultSetup();
}

function saveSetup() {
  localStorage.setItem(SETUP_KEY, JSON.stringify(state.setup));
}

// Une question mal formée (fichier modifié à la main…) planterait le match : on la refuse.
function validQuestion(q, key) {
  const text = (v) => typeof v === 'string' && v.trim() !== '';
  if (!q || typeof q !== 'object') return false;
  if (q.explain != null && typeof q.explain !== 'string') return false;
  const type = BANK_INFO[key].type;
  if (type === 'vf') return text(q.question) && typeof q.answer === 'boolean';
  const choicesOk = Array.isArray(q.choices) && q.choices.length === 4 && q.choices.every(text) && [0, 1, 2, 3].includes(q.answer);
  if (type === 'qsj') return choicesOk && Array.isArray(q.clues) && q.clues.length === 3 && q.clues.every(text);
  return choicesOk && text(q.question);
}

// Avant, le Ramadan avait deux banques par âge : leurs questions vont dans le niveau normal.
function mergeOldBanks(data) {
  ['ramadan_petits', 'ramadan_grands'].forEach((old) => {
    if (!Array.isArray(data[old])) return;
    data.ramadan = (data.ramadan || []).concat(data[old]);
    delete data[old];
  });
  return data;
}

function loadCustom() {
  const custom = {};
  try {
    const saved = mergeOldBanks(JSON.parse(localStorage.getItem(CUSTOM_KEY)) || {});
    Object.keys(BANK_INFO).forEach((k) => {
      if (Array.isArray(saved[k])) custom[k] = saved[k].filter((q) => validQuestion(q, k));
    });
  } catch (e) { /* questions illisibles : on les ignore */ }
  return custom;
}

function loadSeen() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY))); } catch (e) { return new Set(); }
}

function loadSavedMatch() {
  try {
    const s = JSON.parse(localStorage.getItem(MATCH_KEY));
    return s && s.match && s.match.rounds.every((k) => ROUNDS[k]) ? s : null;
  } catch (e) { return null; }
}

function saveMatch() {
  localStorage.setItem(MATCH_KEY, JSON.stringify({
    screen: state.screen, timeLeft: state.timeLeft, timerMax: state.timerMax,
    match: { ...state.match, used: [...state.match.used] }
  }));
}

function saveCustom() {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(state.custom));
}

const state = {
  screen: 'menu',     // 'menu' | 'editor' | 'roundintro' | 'match' | 'result'
  setup: loadSetup(),
  custom: loadCustom(),
  seen: loadSeen(),
  match: null,
  timeLeft: null,
  timerMax: null,     // durée de référence de la barre du chrono (augmente avec +10 s)
  timerHandle: null,
  paused: false,
  confirmQuit: false,
  editorBank: 'ramadan',
  editorMsg: null,
  focusAfterRender: null
};

// ---------- Questions ----------

function getBank(key) {
  return (QUESTION_BANKS[key] || []).concat(state.custom[key] || []);
}

function normalize(raw, key) {
  const type = BANK_INFO[key].type;
  if (type === 'vf') {
    return { question: raw.question, choices: ['Vrai', 'Faux'], answer: raw.answer ? 0 : 1, explain: raw.explain };
  }
  if (type === 'qsj') {
    return { question: 'Qui suis-je ?', clues: raw.clues, ...shuffled(raw), explain: raw.explain };
  }
  return { question: raw.question, ...shuffled(raw), explain: raw.explain };
}

// Mélange les réponses pour que la bonne ne soit pas toujours à la même place.
function shuffled(raw) {
  const order = raw.choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { choices: order.map((i) => raw.choices[i]), answer: order.indexOf(raw.answer) };
}

// Thème « histoire » : choisit d'avance les questions de la manche, réparties du
// début à la fin du récit et gardées dans l'ordre.
function planStory(key) {
  const m = state.match;
  const bank = getBank(key);
  const round = m.rounds[m.r];
  const count = currentRound().count(m);
  if (round === 'finale') return drawInOrder(key, bank.slice(-12), count); // la fin de l'histoire
  const story = bank.filter((q) => !q.intro);
  if (round === 'buzzer') {
    const hard = story.filter((q) => q.hard && !m.used.has(questionId(key, q)));
    return drawInOrder(key, hard.length >= count ? hard : story, count);
  }
  if (round !== 'classique') return drawInOrder(key, story, count);
  // Le match s'ouvre sur quelques questions d'échauffement (autant pour chaque équipe).
  const warmup = drawInOrder(key, bank.filter((q) => q.intro), count > 6 ? 4 : 2);
  return warmup.concat(drawInOrder(key, story, count - warmup.length));
}

// Tire « count » questions réparties sur toute la liste, sans changer leur ordre.
function drawInOrder(key, list, count) {
  const m = state.match;
  const free = list.filter((q) => !m.used.has(questionId(key, q)));
  let pool = free.filter((q) => !state.seen.has(questionId(key, q)));
  if (pool.length < count) {
    list.forEach((q) => state.seen.delete(questionId(key, q)));
    pool = free;
  }
  const n = Math.min(count, pool.length);
  // Une question au hasard dans chaque tranche de la liste.
  return Array.from({ length: n }, (_, i) => {
    const from = Math.floor((i * pool.length) / n);
    const to = Math.floor(((i + 1) * pool.length) / n);
    return pool[from + Math.floor(Math.random() * (to - from))];
  });
}

const questionId = (key, q) => key + ':' + (q.question || q.clues[0]);

// Liens déjà utilisés dans ce match : deux questions liées se donnent la réponse.
function usedLinks() {
  const used = state.match.used;
  const links = Object.keys(BANK_INFO).flatMap((key) =>
    getBank(key).filter((q) => q.lien && used.has(questionId(key, q))).flatMap((q) => q.lien.split(' ')));
  return new Set(links);
}

function pickQuestion(key) {
  const m = state.match;
  const bank = getBank(key);
  const id = (q) => questionId(key, q);
  if ((THEMES[m.theme] || {}).story) {
    if (m.q === 0 || !m.plan) m.plan = planStory(key);
    if (m.plan[m.q]) return ask(m.plan[m.q], key);
  }
  let pool = bank.filter((q) => !state.seen.has(id(q)) && !m.used.has(id(q)));
  if (!pool.length) {
    // Tout a déjà été posé : on recommence, en évitant les questions de ce match.
    bank.forEach((q) => state.seen.delete(id(q)));
    pool = bank.filter((q) => !m.used.has(id(q)));
    if (!pool.length) pool = bank;
  }
  const links = usedLinks();
  const free = pool.filter((q) => !q.lien || !q.lien.split(' ').some((l) => links.has(l)));
  if (free.length) pool = free;
  return ask(pool[Math.floor(Math.random() * pool.length)], key);
}

function ask(q, key) {
  state.match.used.add(questionId(key, q));
  state.seen.add(questionId(key, q));
  localStorage.setItem(SEEN_KEY, JSON.stringify([...state.seen]));
  return normalize(q, key);
}

// « Mélange » : le niveau change toutes les deux questions, pour que les deux
// équipes aient toujours autant de questions faciles et difficiles.
function defaultLevel() {
  const m = state.match;
  if (m.level !== 'mix') return m.level;
  return (Math.floor(m.q / 2) + m.r + m.mixStart) % 2 ? 'grands' : 'petits';
}

function bankFor(round, players) {
  const theme = THEMES[state.match.theme];
  if (theme && theme.banks && !theme.levels) return theme.banks[round.bank];
  const byLevel = (lvl) => (theme && theme.levels ? theme.levels[lvl] : lvl);
  if (round.bank === 'player' || round.bank === 'level') {
    const levels = players.filter(Boolean).map((p) => p.level);
    if (round.bank === 'player' && levels.length) return byLevel(levels[0]);
    // Buzzer : si les deux joueurs n'ont pas le même niveau, on prend le plus facile.
    if (levels.length) return byLevel(levels.includes('petits') ? 'petits' : 'grands');
    return byLevel(defaultLevel());
  }
  return (theme && theme.banks && theme.banks[round.bank]) || round.bank;
}

// ---------- Déroulement du match ----------

function startMatch() {
  const s = state.setup;
  const teams = s.teams.map((t, i) => ({
    name: (t.name || '').trim() || teamDefaultName(t.color),
    color: t.color,
    players: t.players.filter((p) => (p.name || '').trim()).map((p) => ({ name: p.name.trim(), level: p.level })),
    next: 0, score: 0, correct: 0, joker: true
  }));
  const rounds = ['classique', ...OPTIONAL_ROUNDS.filter((k) => s.rounds[k])];
  const total = rounds.reduce((n, k) => n + ROUNDS[k].count(s), 0);

  state.match = {
    teams, rounds, total,
    r: 0, q: 0,
    phase: 'answer', answering: null, players: [],
    disabled: [], hidden: [], cluesShown: 1,
    question: null, message: null, lastSelected: null,
    used: new Set(),
    undo: [],
    perTeam: s.perTeam, theme: s.theme, level: s.level, mixStart: Math.random() < 0.5 ? 0 : 1,
    lit: 0,
    goal: Math.max(6, Math.min(16, Math.round(total * CONFIG.HALL_LANTERNS_RATIO)))
  };
  state.paused = false;
  if (Scene3D.isReady()) {
    Scene3D.setTeams(teams);
    Scene3D.setHallLanterns(state.match.goal, 0);
  }
  showRoundIntro();
}

function currentRound() {
  const m = state.match;
  return ROUNDS[m.rounds[Math.min(m.r, m.rounds.length - 1)]];
}

function showRoundIntro() {
  stopTimer();
  state.timeLeft = null;
  state.screen = 'roundintro';
  if (Scene3D.isReady()) {
    Scene3D.setColor(currentRound().color);
    Scene3D.setActiveTeam(null);
    Scene3D.react(state.match.r === 0 ? 'hello' : 'talk');
  }
  SoundEngine.levelUp();
  const m = state.match;
  if (m.r === 0) { if (m.theme.startsWith('ramadan')) Voice.say('hello', 700); else Voice.stop(); }
  else Voice.say('round_' + m.rounds[m.r], 700);
  render();
}

function takePlayer(team) {
  if (!team.players.length) return null;
  const p = team.players[team.next % team.players.length];
  team.next++;
  return p;
}

function startQuestion() {
  const m = state.match;
  const round = currentRound();
  state.screen = 'match';
  m.disabled = [];
  m.hidden = [];
  m.cluesShown = 1;
  m.lastSelected = null;
  m.timedOut = false;
  m.undo = [];
  m.toChallenge = [];
  m.wheel = null;

  if (round.kind === 'buzzer') {
    m.players = m.teams.map(takePlayer);
    m.answering = null;
    m.phase = 'buzz';
    const names = m.players.map((p, i) => (p ? p.name : m.teams[i].name));
    m.message = { type: 'info', text: `${names.join(' 🆚 ')} : préparez-vous à buzzer !`, de: 'Macht euch bereit zum Buzzern!' };
  } else {
    m.answering = (m.q + m.r) % m.teams.length;
    const p = takePlayer(m.teams[m.answering]);
    m.players = m.teams.map(() => null);
    m.players[m.answering] = p;
    m.phase = 'answer';
    m.message = { type: 'info', text: p ? `Au tour de ${p.name} (${m.teams[m.answering].name}) !` : `Au tour de ${m.teams[m.answering].name} !`, de: `${p ? p.name : m.teams[m.answering].name} ist dran!` };
  }

  m.question = pickQuestion(bankFor(round, m.players));

  if (Scene3D.isReady()) {
    Scene3D.setColor(round.color);
    Scene3D.setActiveTeam(m.answering);
    Scene3D.react('question');
  }
  stopTimer();
  if (m.phase === 'answer') {
    // Le chrono attend que le présentateur ait lu la question et les propositions.
    state.timeLeft = questionDuration();
    state.timerMax = state.timeLeft;
    m.reading = true;
  } else state.timeLeft = null;
  render();
  const q = m.question;
  Voice.sayQuestion(q.clues ? q.clues[0] : q.question, q.choices, 300, () => {
    if (state.match !== m || m.question !== q) return;
    m.reading = false;
    if (m.phase === 'answer' && !state.paused) runTimer();
    render();
  });
}

// ---------- Annuler ----------

const UNDO_FIELDS = ['teams', 'phase', 'answering', 'disabled', 'hidden', 'cluesShown', 'message', 'lastSelected', 'timedOut', 'lit', 'toChallenge'];

// À appeler juste avant chaque action de l'animateur, pour pouvoir revenir en arrière.
function remember() {
  const m = state.match;
  const snap = { timeLeft: state.timeLeft, timerMax: state.timerMax };
  UNDO_FIELDS.forEach((k) => { snap[k] = m[k]; });
  // Pendant l'annonce (ex. un point corrigé) : on reviendrait au moment de répondre,
  // pas dans une annonce sans réponse en attente (le jeu resterait bloqué).
  if (m.phase === 'announce' && m.pending) { snap.phase = m.pending.phase; snap.lastSelected = null; }
  m.undo.push(JSON.stringify(snap));
}

function undo() {
  const m = state.match;
  if (state.screen !== 'match' || state.paused || !m.undo.length || m.phase === 'announce' || m.wheel) return;
  const snap = JSON.parse(m.undo.pop());
  // Même tour de réponse (joker, score…) : le chrono continue là où il en est.
  const sameTurn = snap.phase === m.phase && snap.answering === m.answering && !m.timedOut;
  stopTimer();
  UNDO_FIELDS.forEach((k) => { m[k] = snap[k]; });
  if (!sameTurn) { state.timeLeft = snap.timeLeft; state.timerMax = snap.timerMax; }
  syncScene();
  render();
  runTimer();
}

// Remet la scène 3D en accord avec l'état du match.
function syncScene() {
  const m = state.match;
  if (!Scene3D.isReady()) return;
  Scene3D.setHallLanterns(m.goal, m.lit);
  Scene3D.setActiveTeam(state.screen === 'match' && (m.phase === 'answer' || m.phase === 'steal') ? m.answering : null);
}

// Reprend un match interrompu (page rechargée, retour au menu) ; il revient en pause.
function resumeMatch() {
  const saved = loadSavedMatch();
  if (!saved) return;
  state.match = { ...saved.match, used: new Set(saved.match.used) };
  if (state.match.phase === 'announce' && state.match.pending) {
    state.match.phase = state.match.pending.phase;
    state.match.pending = null;
    state.match.lastSelected = null;
  }
  if (state.match.wheel && state.match.wheel.state === 'spinning') state.match.wheel.state = 'done';
  // Couleurs et noms changés dans le menu entre-temps : le match repris les prend aussi.
  const setupTeams = state.setup.teams;
  if (setupTeams.length === state.match.teams.length) {
    state.match.teams.forEach((t, i) => {
      t.color = setupTeams[i].color;
      t.name = (setupTeams[i].name || '').trim() || teamDefaultName(setupTeams[i].color);
    });
  }
  state.screen = saved.screen;
  state.timeLeft = saved.timeLeft;
  state.timerMax = saved.timerMax;
  state.paused = true;
  if (Scene3D.isReady()) {
    Scene3D.setTeams(state.match.teams);
    Scene3D.setColor(currentRound().color);
    syncScene();
  }
  render();
}

// ---------- Réponses ----------

function buzz(teamIndex) {
  const m = state.match;
  if (state.screen !== 'match' || state.paused || m.phase !== 'buzz') return;
  remember();
  m.answering = teamIndex;
  m.phase = 'answer';
  const p = m.players[teamIndex];
  m.message = { type: 'info', text: `🔔 ${p ? p.name + ' (' + m.teams[teamIndex].name + ')' : m.teams[teamIndex].name} a buzzé !`, de: `${p ? p.name : m.teams[teamIndex].name} hat gebuzzert!` };
  SoundEngine.buzz();
  if (Scene3D.isReady()) { Scene3D.press(teamIndex); Scene3D.setActiveTeam(teamIndex); }
  startTimer();
}

// Une réponse se joue en deux temps :
// 1. l'annonce : le participant appuie sur son buzzer (le chrono s'arrête), dit sa
//    lettre, le présentateur répète la réponse choisie et fait durer le suspense ;
// 2. le verdict : le buzzer s'allume en vert ou en rouge, son, points, explication.
// Entrée (Suivant) pendant l'annonce passe directement au verdict.
const ANNOUNCE_MIN = 1600;   // durée minimale de l'annonce (voix coupée…)
const ANNOUNCE_GAP = 450;    // silence entre la fin de l'annonce et le verdict
let announceToken = 0;

// Fichiers de l'annonce : la lettre dite par le participant (fille ou garçon selon
// son côté), « Vous avez choisi… », la réponse lue par le présentateur, le suspense.
function announceIds(index) {
  const m = state.match;
  const q = m.question;
  const kind = (state.setup.characters || [])[m.answering % 2] === 'fille' ? 'fille' : 'garcon';
  const vf = q.choices.length === 2 && q.choices[0] === 'Vrai' && q.choices[1] === 'Faux';
  const pick = (name, n) => name + '_' + (1 + Math.floor(Math.random() * n));
  if (vf) {
    const word = index === 0 ? 'vrai' : 'faux';
    return ['enfant_' + kind + '_' + word, 'dit_' + word, pick('suspense', 3)];
  }
  const letter = 'abcd'[index];
  return ['enfant_' + kind + '_' + letter, pick('choisi', 3), 'lettre_' + letter, Voice.choiceId(q.choices[index]), pick('suspense', 3)];
}

function answer(index) {
  const m = state.match;
  if (state.screen !== 'match' || state.paused) return;
  if (m.phase !== 'answer' && m.phase !== 'steal') return;
  if (m.disabled.includes(index) || m.hidden.includes(index)) return;
  remember();
  stopTimer();
  if (index < 0) { verdict(index, m.phase); return; } // temps écoulé : pas d'annonce

  const round = currentRound();
  m.timedOut = false;
  m.lastSelected = index;
  m.pending = { index, phase: m.phase };
  m.phase = 'announce';
  m.message = { type: 'info', text: `🔒 ${m.teams[m.answering].name} répond ${'ABCD'[index]}…`, de: `${m.teams[m.answering].name} antwortet ${'ABCD'[index]} …` };
  // Le participant appuie sur son buzzer (déjà fait s'il vient de buzzer).
  if (!(round.kind === 'buzzer' && m.pending.phase === 'answer')) {
    SoundEngine.buzz();
    if (Scene3D.isReady()) Scene3D.press(m.answering);
  }
  render();
  const token = ++announceToken;
  const t0 = performance.now();
  Voice.sayAll(announceIds(index), 450, () => {
    const wait = Math.max(ANNOUNCE_GAP, ANNOUNCE_MIN - (performance.now() - t0));
    setTimeout(() => { if (token === announceToken) finishAnnounce(); }, wait);
  });
}

// Fin de l'annonce (ou l'animateur appuie sur Suivant) : on donne le verdict.
function finishAnnounce() {
  const m = state.match;
  if (!m || state.screen !== 'match' || state.paused || m.phase !== 'announce') return;
  announceToken++;
  Voice.stop();
  if (!m.pending) { m.phase = 'answer'; render(); runTimer(); return; } // par sécurité : jamais bloqué
  const { index, phase } = m.pending;
  m.pending = null;
  verdict(index, phase);
}

function verdict(index, phase) {
  const m = state.match;
  m.phase = phase;
  const wasTimedOut = m.timedOut;
  m.timedOut = false;

  const round = currentRound();
  const team = m.teams[m.answering];
  const q = m.question;
  m.lastSelected = index;
  const later = (fn) => fn();

  if (index === q.answer) {
    const pts = m.phase === 'steal' ? round.steal(m) : round.points(m);
    team.score += pts;
    team.correct++;
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    m.message = { type: 'ok', text: `${cheer} ${team.name} ! +${pts} point${pts > 1 ? 's' : ''}`, de: `Super, ${team.name}! +${pts} Punkt${pts > 1 ? 'e' : ''}` };
    const okTeam = m.answering;
    later(() => {
      SoundEngine.correct();
      SoundEngine.applause();
      if (Scene3D.isReady()) Scene3D.verdict(okTeam, true);
    });
    if (m.lit < m.goal) {
      m.lit++;
      if (Scene3D.isReady()) Scene3D.setHallLanterns(m.goal, m.lit);
      setTimeout(() => SoundEngine.lantern(), 350);
    }
    if (Scene3D.isReady()) { Scene3D.react('happy'); Scene3D.cheer('happy', m.answering); }
    Voice.sayLine('correct', 700);
    reveal();
    return;
  }

  const wrongTeam = m.answering;
  if (!wasTimedOut || index >= 0) later(() => SoundEngine.wrong()); // déjà joué quand le chrono est arrivé à zéro
  if (index >= 0) later(() => { if (Scene3D.isReady()) Scene3D.verdict(wrongTeam, false); });
  if (index >= 0) m.toChallenge = (m.toChallenge || []).filter((t) => t !== wrongTeam).concat(wrongTeam);
  if (Scene3D.isReady()) { Scene3D.react('sad'); Scene3D.cheer('sad', m.answering); }
  const timeout = index < 0;

  if (m.phase === 'answer' && round.steal(m) > 0) {
    // On attend l'animateur (Suivant / Entrée) avant de donner la main à l'autre équipe.
    if (!timeout) m.disabled.push(index);
    if (!wrongLeft().length) {
      // Joker puis erreur : il ne reste que la bonne réponse, ce serait un point cadeau.
      m.message = { type: 'learn', text: 'Après le joker, il ne restait que la bonne réponse : pas de rattrapage cette fois !', de: 'Nach dem Joker blieb nur die richtige Antwort übrig: diesmal kein zweiter Versuch!' };
      reveal();
      return;
    }
    m.phase = 'missed';
    m.lastSelected = null;
    state.timeLeft = null;
    const other = m.teams[nextTeam(m.answering)];
    m.message = { type: 'ko', text: `${timeout ? 'Temps écoulé' : 'Presque'} ! La main passe à ${other.name}…`, de: `${timeout ? 'Zeit abgelaufen' : 'Fast'}! ${other.name} ist dran …` };
    if (Scene3D.isReady()) Scene3D.setActiveTeam(null);
    Voice.sayLine('missed', 600);
    render();
    return;
  }

  m.message = { type: 'learn', text: 'Pas grave, on apprend ensemble !', de: 'Nicht schlimm, wir lernen zusammen!' };
  Voice.sayLine('learn', 600);
  reveal();
}

// L'animateur passe la question (personne ne buzze, question déjà connue…).
function skipQuestion() {
  const m = state.match;
  if (state.screen === 'match' && !state.paused && m.wheel) { closeChallenge(false); return; }
  if (state.screen !== 'match' || state.paused || m.phase === 'reveal') return;
  remember();
  m.lastSelected = null;
  m.message = { type: 'learn', text: 'On passe : voici la réponse !', de: 'Weiter: Hier ist die Antwort!' };
  Voice.stop();
  reveal();
}

// Après une erreur, la main passe à l'équipe suivante.
function nextTeam(i) {
  return (i + 1) % state.match.teams.length;
}

function startSteal() {
  const m = state.match;
  remember();
  const round = currentRound();
  m.phase = 'steal';
  m.answering = nextTeam(m.answering);
  if (m.question.clues) m.cluesShown = m.question.clues.length;
  const other = m.teams[m.answering];
  const p = m.players[m.answering];
  m.message = { type: 'info', text: `${p ? p.name + ' (' + other.name + ')' : other.name}, à vous d'essayer (+${round.steal(m)})`, de: `${p ? p.name : other.name}, versucht es (+${round.steal(m)})` };
  if (Scene3D.isReady()) Scene3D.setActiveTeam(m.answering);
  startTimer();
}

// Chrono à zéro : rien ne se passe tout seul, l'animateur choisit
// Continuer (on applique la fin du temps) ou +10 s (l'équipe continue).
function onTimeUp() {
  const m = state.match;
  stopTimer();
  state.timeLeft = 0;
  m.timedOut = true;
  m.message = { type: 'ko', text: '⏱ Temps écoulé ! +10 s ou Continuer ?', de: 'Zeit abgelaufen!' };
  SoundEngine.wrong();
  Voice.say('timeup', 500);
  render();
}

function addTime() {
  const m = state.match;
  if (state.screen !== 'match' || state.paused || !m) return;
  if (m.phase !== 'answer' && m.phase !== 'steal') return;
  if (state.timeLeft == null) return; // mode « temps libre »
  state.timeLeft += 10;
  state.timerMax = Math.max(state.timerMax || 0, state.timeLeft);
  if (m.timedOut) {
    m.timedOut = false;
    const team = m.teams[m.answering];
    m.message = { type: 'info', text: `⏱ +10 secondes pour ${team.name} !`, de: `+10 Sekunden für ${team.name}!` };
  }
  SoundEngine.lantern();
  render();
  runTimer();
}

function reveal() {
  const m = state.match;
  m.phase = 'reveal';
  m.timedOut = false;
  stopTimer();
  state.timeLeft = null;
  if (m.question.clues) m.cluesShown = m.question.clues.length;
  if (Scene3D.isReady()) Scene3D.setActiveTeam(null);
  render();
}

function next() {
  const m = state.match;
  if (state.paused) return;
  if (state.screen === 'roundintro') { startQuestion(); return; }
  if (state.screen !== 'match') return;
  if (m.phase === 'announce') { finishAnnounce(); return; }
  if (m.timedOut) { answer(-1); return; }
  if (m.phase === 'missed') { startSteal(); return; }
  if (m.phase !== 'reveal') return;
  if (m.wheel) {
    if (m.wheel.state === 'ready') spinWheel();
    else if (m.wheel.state === 'done') closeChallenge(true);
    return;
  }
  if (challengeDue()) { openWheel(); return; }
  advance();
}

// Après le verdict : question suivante, manche suivante ou résultats.
function advance() {
  const m = state.match;
  m.q++;
  if (m.q >= currentRound().count(state.match)) {
    m.q = 0;
    m.r++;
    if (m.r >= m.rounds.length) { showResult(); return; }
    showRoundIntro();
    return;
  }
  startQuestion();
}

// ---------- Roue des challenges ----------
// Chaque équipe qui a donné une mauvaise réponse fait un petit défi à la fin de la
// question (pas pour un temps écoulé). L'animateur lance la roue, puis valide.

const wheelOn = () => state.setup.challenges !== false;
const challengeDue = () => wheelOn() && (state.match.toChallenge || []).length > 0;

function openWheel() {
  const m = state.match;
  const team = m.toChallenge[0];
  const p = m.players[team];
  m.wheel = { id: Date.now(), team, who: p ? `${p.name} (${m.teams[team].name})` : m.teams[team].name, state: 'ready', cat: null, item: null, rest: null };
  SoundEngine.levelUp();
  Voice.say('roue_intro', 300);
  if (Scene3D.isReady()) Scene3D.react('talk');
  render();
}

function spinWheel() {
  const m = state.match;
  const w = m.wheel;
  if (!w || w.state !== 'ready') return;
  Voice.stop();
  const cat = Math.floor(Math.random() * CHALLENGES.length);
  const c = CHALLENGES[cat];
  // pas deux fois le même défi tant que la catégorie n'a pas été épuisée
  let used = m.usedChallenges || [];
  let free = c.list.map((_, i) => i).filter((i) => !used.includes(c.key + '_' + i));
  if (!free.length) { used = used.filter((k) => !k.startsWith(c.key + '_')); free = c.list.map((_, i) => i); }
  const item = free[Math.floor(Math.random() * free.length)];
  m.usedChallenges = used.concat(c.key + '_' + item);
  w.state = 'spinning';
  w.cat = cat;
  w.item = item;
  w.rest = Wheel.spin(cat * Wheel.SEG + Wheel.SEG / 2 + (Math.random() - 0.5) * Wheel.SEG * 0.6, 5200, () => {
    if (state.match !== m || m.wheel !== w || w.state !== 'spinning') return;
    w.state = 'done';
    SoundEngine.lantern();
    Voice.say('defi_' + c.key + '_' + (item + 1), 400);
    render();
  });
  render();
}

function closeChallenge(success) {
  const m = state.match;
  const w = m.wheel;
  if (!w || w.state === 'spinning') return;
  Voice.stop();
  if (success && w.state === 'done') {
    SoundEngine.applause();
    if (Scene3D.isReady()) { Scene3D.react('happy'); Scene3D.cheer('happy', w.team); }
  }
  m.toChallenge = m.toChallenge.slice(1);
  m.wheel = null;
  if (challengeDue()) { openWheel(); return; }
  advance();
}

function wheelView() {
  const m = state.match;
  if (state.screen !== 'match' || !m || !m.wheel) return null;
  const w = m.wheel;
  const text = w.cat != null ? CHALLENGES[w.cat].list[w.item].text : '';
  const de = deOn() ? { label: w.cat != null ? deText(CHALLENGES[w.cat].label) : '', text: deText(text) } : null;
  return { ...w, color: m.teams[w.team].color, text, de };
}

function showResult() {
  state.screen = 'result';
  localStorage.removeItem(MATCH_KEY);
  SoundEngine.victory();
  Voice.say('end', 2500);
  if (Scene3D.isReady()) {
    Scene3D.setActiveTeam(null);
    Scene3D.react('finale');
    const best = Math.max(...state.match.teams.map((t) => t.score));
    Scene3D.cheer('finale', null, state.match.teams.map((t, i) => (t.score === best ? i : -1)).filter((i) => i >= 0));
  }
  render();
}

function nextClue() {
  const m = state.match;
  if (state.screen !== 'match' || state.paused || !m.question.clues || m.phase !== 'answer') return;
  if (m.cluesShown >= m.question.clues.length) return;
  remember();
  m.cluesShown++;
  Voice.sayText(m.question.clues[m.cluesShown - 1]);
  if (Scene3D.isReady()) Scene3D.react('clue');
  render();
}

// Mauvaises réponses encore cliquables.
function wrongLeft() {
  const m = state.match;
  return m.question.choices.map((_, i) => i)
    .filter((i) => i !== m.question.answer && !m.disabled.includes(i) && !m.hidden.includes(i));
}

// Le joker n'est proposé que s'il sert à quelque chose (au moins deux mauvaises réponses restantes).
function canJoker() {
  const m = state.match;
  return state.screen === 'match' && (m.phase === 'answer' || m.phase === 'steal')
    && m.teams[m.answering].joker && wrongLeft().length >= 2;
}

function useJoker(teamIndex) {
  const m = state.match;
  if (state.paused || !canJoker()) return;
  if (teamIndex != null && teamIndex !== m.answering) return;
  remember();
  const team = m.teams[m.answering];
  // Retire deux mauvaises réponses (ou une seule si l'autre équipe en a déjà éliminé une).
  const wrong = wrongLeft().sort(() => Math.random() - 0.5);
  m.hidden = m.hidden.concat(wrong.slice(0, Math.min(2, wrong.length - 1)));
  team.joker = false;
  m.message = { type: 'info', text: `${team.name} utilise son joker 50/50 !`, de: `${team.name} benutzt den 50/50-Joker!` };
  SoundEngine.lantern();
  render();
}

function adjustScore(teamIndex, delta) {
  if (state.screen !== 'match' && state.screen !== 'result') return;
  if (state.screen === 'match') remember();
  const t = state.match.teams[teamIndex];
  t.score = Math.max(0, t.score + delta);
  render();
}

// ---------- Chrono ----------

function questionDuration() {
  const base = { none: null, normal: CONFIG.QUESTION_TIME, fast: CONFIG.FAST_QUESTION_TIME }[state.setup.timeMode];
  if (!base) return null;
  return Math.round(base * (currentRound().timeFactor || 1));
}

function startTimer() {
  if (state.match) state.match.reading = false;
  state.timeLeft = questionDuration();
  state.timerMax = state.timeLeft;
  render();
  runTimer();
}

function stopTimer() {
  clearInterval(state.timerHandle);
}

function runTimer() {
  stopTimer();
  if (state.timeLeft == null || state.paused || (state.match && (state.match.timedOut || state.match.reading))) return;
  state.timerHandle = setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      onTimeUp();
    } else {
      // Mise à jour légère : un render() complet relancerait les animations d'apparition.
      const fill = document.querySelector('.timer-fill');
      const secs = document.querySelector('.timer-secs');
      if (fill) fill.style.width = (state.timeLeft / state.timerMax) * 100 + '%';
      if (secs) secs.textContent = state.timeLeft;
      if (state.timeLeft <= 5) SoundEngine.tick();
      publish();
    }
  }, 1000);
}

// ---------- Pause ----------

function isPlaying() {
  return state.screen === 'match' || state.screen === 'roundintro';
}

// La voix a été coupée pendant la lecture des propositions : on lance le chrono.
function endReading() {
  const m = state.match;
  if (!m || !m.reading) return;
  m.reading = false;
  if (m.phase === 'answer' && !state.paused) runTimer();
}

function togglePause() {
  if (!isPlaying()) return;
  state.paused = !state.paused;
  state.confirmQuit = false;
  // Couper la lecture en cours : le chrono repart à la reprise.
  if (state.paused) { stopTimer(); Voice.stop(); if (state.match) state.match.reading = false; }
  render();
  if (!state.paused) {
    if (state.match && state.match.phase === 'announce') { finishAnnounce(); return; }
    runTimer();
  }
}

function quitToMenu() {
  stopTimer();
  Voice.stop();
  if (state.match) state.match.reading = false;
  if (isPlaying()) saveMatch(); // on pourra le reprendre depuis le menu
  state.paused = false;
  state.confirmQuit = false;
  state.screen = 'menu';
  if (Scene3D.isReady()) Scene3D.setTeams(null);
  render();
}

// ---------- Rendu ----------

// ---------- Mode Français + Allemand ----------
// L'écrit reste en français, avec la traduction allemande en dessous (js/data/deutsch.js).
// La voix reste en français.
const deOn = () => state.setup.lang === 'de';
const deText = (fr) => (deOn() && typeof DEUTSCH !== 'undefined' && DEUTSCH[fr]) || '';
const deSpan = (de) => (de && deOn() ? `<span class="de" lang="de">${escapeHtml(de)}</span>` : '');
// Texte français échappé, suivi de sa traduction allemande s'il en a une.
const bi = (fr) => escapeHtml(fr) + deSpan(deText(fr));

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML.replace(/"/g, '&quot;');
}

let lastView = null;

function render() {
  if (isPlaying()) saveMatch();
  const app = document.getElementById('app');
  const views = {
    menu: renderMenu, editor: renderEditor, roundintro: renderRoundIntro,
    match: renderMatch, result: renderResult
  };
  // Même question qu'avant : on ne rejoue pas l'animation d'apparition (sinon la bulle clignote).
  const view = isPlaying() ? [state.screen, state.match.r, state.match.q].join() : state.screen;
  app.classList.toggle('same-view', view === lastView);
  lastView = view;
  app.innerHTML = views[state.screen]() + (isPlaying() ? renderPause() : '');
  const wheelNode = Wheel.sync(isPlaying() ? wheelView() : null);
  if (wheelNode) app.insertBefore(wheelNode, app.querySelector('.pause-overlay'));
  // Après le HTML : sans la barre de défilement du menu, la salle prend toute la largeur.
  if (Scene3D.isAvailable() && Scene3D.isReady()) {
    if (state.screen === 'menu' || state.screen === 'editor') Scene3D.hide();
    else Scene3D.show();
  }
  if (state.focusAfterRender) {
    const el = document.querySelector(state.focusAfterRender);
    if (el) el.focus();
    state.focusAfterRender = null;
  }
  fitMatch();
  syncBubble();
  publish();
}

// Dit à la scène 3D où s'arrête la bulle, pour qu'elle garde le visage du présentateur dessous.
// offsetTop plutôt que getBoundingClientRect : l'animation d'apparition ne fausse pas la mesure.
const SIDEWAYS = window.matchMedia('(max-height: 480px) and (min-aspect-ratio: 5/4)'); // même règle dans style.css

// Sur téléphone, si une question longue déborde ou cache le visage, on resserre les textes par paliers.
const PHONE = window.matchMedia('(max-width: 600px), (max-height: 480px) and (min-aspect-ratio: 5/4)');
function fitMatch() {
  const screen = document.querySelector('.team-screen');
  if (!screen) return;
  screen.classList.remove('dense', 'denser');
  if (!PHONE.matches) return;
  const tight = () => {
    if (document.documentElement.scrollHeight > window.innerHeight) return true;
    if (SIDEWAYS.matches) return false; // le visage est à côté, pas dessous
    const first = [...screen.querySelector('.team-bottom').children].find((el) => el.offsetHeight);
    const bubble = screen.querySelector('.team-question').parentElement;
    return first.getBoundingClientRect().top - bubble.getBoundingClientRect().bottom < 120;
  };
  if (tight()) screen.classList.add('dense');
  if (tight()) screen.classList.add('denser');
}

function syncBubble() {
  const bubble = document.querySelector('.team-question');
  const aside = SIDEWAYS.matches && state.screen !== 'menu' && state.screen !== 'editor';
  Scene3D.setHostAt(aside ? 0.19 : 0.5);
  let bottom = 0;
  if (bubble && !aside) {
    bottom = bubble.offsetHeight + 20 - window.scrollY; // 20 : la pointe de la bulle et un peu d'air
    for (let el = bubble; el; el = el.offsetParent) bottom += el.offsetTop;
  }
  Scene3D.setClearTop(bottom);
}
window.addEventListener('resize', () => { fitMatch(); syncBubble(); });

const toggleBtn = (action, attrs, active, label) =>
  `<button data-action="${action}" ${attrs} class="menu-toggle-btn ${active ? 'active' : ''}">${label}</button>`;

function renderMenu() {
  const s = state.setup;
  const total = ['classique', ...OPTIONAL_ROUNDS.filter((k) => s.rounds[k])]
    .reduce((n, k) => n + ROUNDS[k].count(s), 0);
  const saved = loadSavedMatch();

  const teamsHtml = s.teams.map((t, ti) => `
    <div class="team-setup" style="--team-color:${t.color}">
      <div class="team-setup-head">
        <input class="menu-input team-setup-name" data-bind="team-name" data-team="${ti}" type="text" maxlength="18"
          value="${escapeHtml(t.name)}" aria-label="Nom de l'équipe ${ti + 1}">
        ${s.teams.length > 2 ? `<button class="player-remove" data-action="remove-team" data-team="${ti}" aria-label="Retirer cette équipe" title="Retirer cette équipe">✕</button>` : ''}
      </div>
      <div class="color-row" role="group" aria-label="Couleur de l'équipe">
        ${CONFIG.TEAM_COLORS.map((c) => {
          const taken = c.hex !== t.color && s.teams.some((u) => u.color === c.hex);
          return `<button class="color-swatch ${c.hex === t.color ? 'active' : ''}" style="--swatch:${c.hex}" data-action="set-team-color"
            data-team="${ti}" data-color="${c.hex}" ${taken ? 'disabled' : ''} title="${c.name}${taken ? ' (déjà prise)' : ''}" aria-label="${c.name}"></button>`;
        }).join('')}
      </div>
      <div class="player-list">
        ${t.players.map((p, pi) => `
          <div class="player-row">
            <input class="menu-input" data-bind="player-name" data-team="${ti}" data-player="${pi}" type="text" maxlength="16"
              value="${escapeHtml(p.name)}" placeholder="Prénom" aria-label="Prénom du joueur">
            ${!hasLevels(s.theme) ? '' : `<button class="player-level ${p.level}" data-action="toggle-player-level" data-team="${ti}" data-player="${pi}"
              title="Niveau des questions pour ce joueur">${p.level === 'petits' ? '7-10 ans' : '11-15 ans'}</button>`}
            <button class="player-remove" data-action="remove-player" data-team="${ti}" data-player="${pi}" aria-label="Retirer">✕</button>
          </div>`).join('')}
      </div>
      <button class="player-add" data-action="add-player" data-team="${ti}">+ Ajouter un joueur</button>
    </div>`).join('');

  return `
  <div class="screen menu-screen">
    <div class="menu-header">
      <h1 class="title">${FANOUS} Quiz Quest</h1>
      <p class="subtitle">Équipe contre équipe : la lanterne pose les questions !</p>
    </div>

    <div class="menu-panel">
      ${saved ? `<div class="resume-box">
        <span>Match en cours : <b>${saved.match.teams.map((t) => `${escapeHtml(t.name)} ${t.score}`).join(' – ')}</b></span>
        <button class="menu-tool-btn" data-action="resume-match">▶️ Reprendre ce match</button>
      </div>` : ''}
      <p class="field-label">Les équipes <span class="hint">(les prénoms sont facultatifs)</span></p>
      <div class="team-setup-row">${teamsHtml}</div>
      ${s.teams.length < CONFIG.MAX_TEAMS ? `<button class="player-add team-add" data-action="add-team">+ Ajouter une équipe</button>` : ''}

      <div class="time-mode-select">
        <p class="field-label">Sur la scène <span class="hint">(leurs habits prennent la couleur de l'équipe)</span></p>
        <div class="menu-two-cols">
          ${['À gauche', 'À droite'].map((label, side) => `<div class="char-pick" role="group" aria-label="${label}">
            <p class="hint">${label}${s.teams.length === 2 ? ' (' + escapeHtml(s.teams[side].name) + ')' : ''}</p>
            <div class="menu-toggle-row">
              ${toggleBtn('set-character', `data-side="${side}" data-kind="fille"`, s.characters[side] === 'fille', '👧 Fille')}
              ${toggleBtn('set-character', `data-side="${side}" data-kind="garcon"`, s.characters[side] === 'garcon', '👦 Garçon')}
            </div>
          </div>`).join('')}
        </div>
      </div>

      <div class="${hasLevels(s.theme) ? 'menu-two-cols' : ''}">
      <div class="time-mode-select">
        <p class="field-label">Niveau</p>
        <div class="menu-toggle-row">
          ${Object.entries(THEMES).filter(([, t]) => !t.hidden).map(([k, t]) => toggleBtn('set-theme', `data-theme="${k}"`, s.theme === k, t.label)).join('')}
        </div>
        ${THEMES[s.theme].hint ? `<p class="hint theme-hint">${THEMES[s.theme].hint}</p>` : ''}
      </div>
      ${!hasLevels(s.theme) ? '' : `<div class="time-mode-select">
        <p class="field-label">Niveau des questions <span class="hint">(quand aucun prénom n'est indiqué)</span></p>
        <div class="menu-toggle-row">
          ${Object.entries(LEVELS).map(([k, l]) => toggleBtn('set-level', `data-level="${k}"`, s.level === k, l)).join('')}
        </div>
      </div>`}
      </div>

      <div class="time-mode-select">
        <p class="field-label">Manches</p>
        <div class="menu-toggle-row">
          ${toggleBtn('noop', '', true, `${FANOUS} Questions ×${s.perTeam * s.teams.length}`)}
          ${OPTIONAL_ROUNDS.map((k) => toggleBtn('toggle-round', `data-round="${k}"`, s.rounds[k], `${ROUNDS[k].icon} ${ROUNDS[k].title}`)).join('')}
          ${toggleBtn('toggle-challenges', '', s.challenges !== false, '🎡 Roue des challenges')}
        </div>
        ${s.challenges !== false ? '<p class="hint theme-hint">Après une mauvaise réponse, le participant fait un petit défi tiré par la roue (sport, Coran, invocations…).</p>' : ''}
      </div>

      <div class="time-mode-select">
        <p class="field-label">Langue de l'écrit <span class="hint">(la voix reste en français)</span></p>
        <div class="menu-toggle-row">
          ${toggleBtn('set-lang', 'data-lang="fr"', !deOn(), '🇫🇷 Français')}
          ${toggleBtn('set-lang', 'data-lang="de"', deOn(), '🇫🇷 Français + 🇩🇪 Deutsch')}
        </div>
        ${deOn() ? '<p class="hint theme-hint">La traduction allemande s\'affiche sous les questions, les réponses, les explications et les défis.</p>' : ''}
      </div>

      <div class="menu-two-cols">
        <div class="time-mode-select">
          <p class="field-label">Questions par équipe</p>
          <div class="menu-toggle-row">
            ${CONFIG.TEAM_QUESTIONS_OPTIONS.map((n) => toggleBtn('set-per-team', `data-count="${n}"`, s.perTeam === n, n)).join('')}
          </div>
        </div>
        <div class="time-mode-select">
          <p class="field-label">Temps pour répondre</p>
          <div class="menu-toggle-row">
            ${toggleBtn('set-time', 'data-mode="none"', s.timeMode === 'none', 'Libre')}
            ${toggleBtn('set-time', 'data-mode="normal"', s.timeMode === 'normal', `${CONFIG.QUESTION_TIME}s`)}
            ${toggleBtn('set-time', 'data-mode="fast"', s.timeMode === 'fast', `${CONFIG.FAST_QUESTION_TIME}s`)}
          </div>
        </div>
      </div>

      <div class="menu-launch"><button class="menu-primary-btn" data-action="start-match">Lancer le match (${total} questions)</button></div>

      <div class="menu-tools">
        <button class="menu-tool-btn" data-action="open-editor">✏️ Mes questions</button>
        <button class="menu-tool-btn" data-action="open-presenter">📺 Vue animateur</button>
      </div>

      <p class="menu-rules">
        On ne perd jamais de points. Chaque bonne réponse allume une lanterne de la salle :
        si toute la salle est illuminée à la fin, tout le monde a gagné !<br>
        Clavier : 1-4 répondre A-D · Entrée suivant · T +10 s · I indice · J joker 50/50 · S passer la question · Z annuler · ${CONFIG.BUZZER_KEYS.map((k) => k.toUpperCase()).join('/')} buzzer · F plein écran · P ou Échap pause
      </p>
    </div>
  </div>`;
}

function renderLanternHud() {
  const m = state.match;
  return `<span class="lantern-hud" title="Lanternes allumées par tout le monde">${FANOUS} ${m.lit} / ${m.goal}</span>`;
}

function renderRoundIntro() {
  const m = state.match;
  const round = currentRound();
  return `
  <div class="screen round-intro">
    <div class="round-intro-tag">${m.theme && m.theme !== 'general' ? THEMES[m.theme].label + ' · ' : ''}Manche ${m.r + 1} / ${m.rounds.length}</div>
    <h2>${round.icon} ${bi(round.title)}</h2>
    <p>${escapeHtml(round.rules(m))}${deSpan(round.rulesDe && round.rulesDe(m))}</p>
    <div class="round-intro-scores">
      ${m.teams.map((t) => `<span style="--team-color:${t.color}"><b>${escapeHtml(t.name)}</b> ${t.score}</span>`).join('')}
      ${renderLanternHud()}
    </div>
    <button class="btn-primary" data-action="next">C'est parti ! ▶</button>
  </div>`;
}

function renderTeamCard(t, i) {
  const m = state.match;
  const revealed = m.phase === 'reveal';
  const active = !revealed && m.phase !== 'missed' && m.answering === i;
  const buzzing = m.phase === 'buzz';
  const player = m.players[i];
  const jokerReady = active && canJoker();
  return `
  <div class="team-card ${active ? 'active' : ''} ${buzzing ? 'buzzable' : ''}" style="--team-color:${t.color}"
    ${buzzing ? `data-action="buzz" data-team="${i}"` : ''}>
    <div class="team-card-name">${escapeHtml(t.name)}</div>
    <div class="team-card-score">${t.score}</div>
    ${player ? `<div class="team-card-player">🙋 ${escapeHtml(player.name)}</div>` : ''}
    ${buzzing ? `<div class="team-card-turn">🔔 <span class="buzz-key">Touche ${CONFIG.BUZZER_KEYS[i].toUpperCase()}</span><span class="buzz-tap">Buzzer !</span></div>` : ''}
    ${active ? `<div class="team-card-turn">${bi(m.phase === 'steal' ? "À vous d'essayer !" : 'À vous !')}</div>` : ''}
    <div class="team-card-tools">
      ${jokerReady ? `<button class="joker-btn" data-action="joker" data-team="${i}">🃏 50/50</button>` : `<span class="joker-state">${t.joker ? '🃏 joker' : ''}</span>`}
      <span class="team-card-adjust">
        <button data-action="adjust-score" data-team="${i}" data-delta="-1" aria-label="Retirer un point">−</button>
        <button data-action="adjust-score" data-team="${i}" data-delta="1" aria-label="Ajouter un point">+</button>
      </span>
    </div>
  </div>`;
}

function renderMatch() {
  const m = state.match;
  const round = currentRound();
  const q = m.question;
  const revealed = m.phase === 'reveal';
  const roundCount = round.count(state.match);
  const last = m.q + 1 >= roundCount && m.r + 1 >= m.rounds.length;

  let bubble = `<div class="speech-bubble team-question">${bi(q.question)}</div>`;
  if (q.clues) {
    const pts = m.phase === 'steal' ? round.steal(m) : round.points(m);
    bubble = `
    <div class="speech-bubble team-question qsj">
      <div class="qsj-title"><span>${bi('Qui suis-je ?')}</span> ${m.phase === 'answer' && m.cluesShown < q.clues.length ? `<button class="btn-secondary qsj-next" data-action="clue">Indice suivant (I)</button>` : ''} ${revealed ? '' : `<span class="qsj-points">vaut ${pts} pt${pts > 1 ? 's' : ''}</span>`}</div>
      <ol class="qsj-clues">${q.clues.slice(0, m.cluesShown).map((c) => `<li>${bi(c)}</li>`).join('')}</ol>
    </div>`;
  }

  const choicesHtml = q.choices.map((c, i) => {
    let cls = 'choice-btn';
    const off = m.disabled.includes(i);
    const hidden = m.hidden.includes(i);
    if (off) cls += ' wrong';
    if (hidden) cls += ' hidden-choice';
    if (m.phase === 'announce' && i === m.lastSelected) cls += ' locked';
    if (revealed) {
      if (i === q.answer) cls += ' correct';
      else if (i === m.lastSelected) cls += ' wrong';
      else cls += ' faded';
    }
    const disabled = revealed || off || hidden || m.phase === 'buzz' || m.phase === 'missed' || m.phase === 'announce';
    return `<button class="${cls}" data-action="answer" data-index="${i}" ${disabled ? 'disabled' : ''}>
      <span class="choice-key">${'ABCD'[i]}</span><span class="choice-text">${bi(c)}</span>
    </button>`;
  }).join('');

  const timerHtml = state.timeLeft != null && (m.phase === 'answer' || m.phase === 'steal')
    ? `<div class="team-timer"><div class="timer-bar"><div class="timer-fill" style="width:${(state.timeLeft / state.timerMax) * 100}%"></div></div><span class="timer-secs">${state.timeLeft}</span>
        <button class="add-time-btn" data-action="add-time" title="Ajouter 10 secondes (touche T)">+10 s</button></div>`
    : '';

  // L'animateur garde la main : bouton pour passer à l'étape suivante.
  let nextBtn = '';
  if (revealed) nextBtn = challengeDue() ? '🎡 Roue des challenges ▶' : last ? 'Voir les résultats 🏆' : 'Question suivante ▶';
  else if (m.phase === 'missed') nextBtn = `Donner la main à ${escapeHtml(m.teams[nextTeam(m.answering)].name)} ▶`;
  else if (m.timedOut) nextBtn = 'Continuer ▶';
  else if (m.phase === 'announce') nextBtn = 'Voir la réponse ▶';
  const actions = [
    m.undo.length && !m.wheel && (revealed || m.phase === 'missed') ? '<button class="btn-secondary team-undo" data-action="undo" title="Revenir en arrière (touche Z)">↩ Annuler</button>' : '',
    nextBtn ? `<button class="btn-primary team-next" data-action="next">${nextBtn}</button>` : '',
    m.phase === 'buzz' ? '<button class="btn-secondary team-undo" data-action="skip" title="Touche S">Personne ne buzze ? Voir la réponse</button>' : ''
  ].join('');

  const explain = revealed
    ? `<div class="team-explain">✅ Réponse${deOn() ? ' · Antwort' : ''} : <strong>${bi(q.choices[q.answer])}</strong>${q.explain ? `<br><span>${bi(q.explain)}</span>` : ''}</div>`
    : '';

  const center = `
        <div class="progress-tag">${round.icon} ${round.title} · ${m.q + 1} / ${roundCount} ${renderLanternHud()}</div>
        ${bubble}`;

  return `
  <div class="screen team-screen">
    <button class="pause-btn" data-action="toggle-pause" aria-label="Menu pause">☰</button>
    ${m.teams.length === 2 ? `<div class="team-top">
      ${renderTeamCard(m.teams[0], 0)}
      <div class="team-center">${center}</div>
      ${renderTeamCard(m.teams[1], 1)}
    </div>` : `<div class="team-top many" style="--teams:${m.teams.length}">
      ${m.teams.map((t, i) => renderTeamCard(t, i)).join('')}
      <div class="team-center">${center}</div>
    </div>`}

    <div class="team-bottom">
      <div class="team-message team-message-${m.message.type}">${escapeHtml(m.message.text)}${deSpan(m.message.de)}</div>
      ${m.phase === 'buzz' ? `<div class="buzz-prompt">🔔 ${bi('Buzzez !')}</div>` : ''}
      ${explain}
      ${timerHtml}
      <div class="choices-grid ${q.choices.length === 2 ? 'two-choices' : ''}">${choicesHtml}</div>
      ${actions ? `<div class="team-actions">${actions}</div>` : ''}
    </div>
  </div>`;
}

function renderResult() {
  const m = state.match;
  const best = Math.max(...m.teams.map((t) => t.score));
  const winners = m.teams.filter((t) => t.score === best);
  const names = winners.map((t) => escapeHtml(t.name));
  const title = winners.length === m.teams.length ? '🤝 Égalité parfaite !'
    : winners.length > 1 ? `🏆 Égalité en tête : ${names.slice(0, -1).join(', ')} et ${names[names.length - 1]} !`
    : `🏆 Victoire : ${names[0]} !`;
  const allLit = m.lit >= m.goal;
  return `
  <div class="screen end-screen victory-screen team-result">
    <h2>${title}</h2>
    <div class="team-result-scores" style="--teams:${m.teams.length}">
      ${m.teams.map((t) => `
        <div class="team-card" style="--team-color:${t.color}">
          <div class="team-card-name">${escapeHtml(t.name)}</div>
          <div class="team-card-score">${t.score}</div>
          <div class="team-card-sub">${t.correct} bonne${t.correct > 1 ? 's' : ''} réponse${t.correct > 1 ? 's' : ''}</div>
        </div>`).join('')}
    </div>
    <div class="collective ${allLit ? 'win' : ''}">
      ${allLit
        ? `${FANOUS} Toute la salle est illuminée (${m.lit}/${m.goal}) : tout le monde a gagné, ensemble !`
        : `${FANOUS} ${m.lit} lanterne${m.lit > 1 ? 's' : ''} allumée${m.lit > 1 ? 's' : ''} sur ${m.goal}. Encore un petit effort la prochaine fois pour illuminer toute la salle !`}
    </div>
    <p class="team-result-msg">MachaAllah, bravo à tous les participants ! Chacun a appris quelque chose aujourd'hui 🌙</p>
    <div class="btn-row">
      <button class="btn-primary" data-action="start-match">Revanche</button>
      <button class="btn-secondary" data-action="to-menu">Menu</button>
    </div>
  </div>`;
}

function renderPause() {
  if (!state.paused) return '';
  const s = state.setup;
  return `
  <div class="pause-overlay">
    <div class="pause-panel">
      <h2>⏸ Pause</h2>
      <div class="pause-menu-list">
        <button class="btn-primary" data-action="toggle-pause">▶️ Reprendre</button>
        <div class="btn-row">
          <button data-action="set-time" data-mode="none" class="mode-btn ${s.timeMode === 'none' ? 'active' : ''}">Temps libre</button>
          <button data-action="set-time" data-mode="normal" class="mode-btn ${s.timeMode === 'normal' ? 'active' : ''}">${CONFIG.QUESTION_TIME}s</button>
          <button data-action="set-time" data-mode="fast" class="mode-btn ${s.timeMode === 'fast' ? 'active' : ''}">${CONFIG.FAST_QUESTION_TIME}s</button>
        </div>
        <button class="btn-secondary" data-action="toggle-sound">${SoundEngine.isMuted() ? '🔇 Son coupé' : '🔊 Son activé'}</button>
        <button class="btn-secondary" data-action="toggle-voice">${Voice.isOff() ? '🤐 Voix du présentateur coupée' : '🗣️ Voix du présentateur activée'} (V)</button>
        <button class="btn-secondary" data-action="toggle-lang">${deOn() ? '🇩🇪 Traduction allemande affichée' : '🇫🇷 Français seulement'}</button>
        <button class="btn-secondary" data-action="toggle-challenges">${s.challenges !== false ? '🎡 Roue des challenges activée' : '🎡 Roue des challenges coupée'}</button>
        <button class="btn-secondary" data-action="open-presenter">📺 Vue animateur</button>
        ${state.confirmQuit
          ? `<p class="quit-confirm">Quitter ? Tu pourras reprendre ce match depuis le menu.</p>
             <div class="btn-row"><button class="btn-primary" data-action="quit">Oui, quitter</button><button class="btn-secondary" data-action="cancel-quit">Non</button></div>`
          : '<button class="btn-secondary" data-action="ask-quit">🚪 Quitter le match</button>'}
      </div>
    </div>
  </div>`;
}

// ---------- Éditeur de questions ----------

function renderEditor() {
  const key = state.editorBank;
  const info = BANK_INFO[key];
  const custom = state.custom[key] || [];
  const builtIn = (QUESTION_BANKS[key] || []).length;

  const choiceInputs = (n) => Array.from({ length: n }, (_, i) => `
    <label class="editor-choice">
      <input type="radio" name="ed-answer" value="${i}" ${i === 0 ? 'checked' : ''}>
      <input type="text" class="menu-input" id="ed-choice-${i}" placeholder="Réponse ${i + 1}">
    </label>`).join('');

  let form;
  if (info.type === 'vf') {
    form = `
      <input type="text" class="menu-input" id="ed-question" placeholder="Affirmation (ex. : Le Coran contient 114 sourates.)">
      <div class="editor-vf">
        <label><input type="radio" name="ed-answer" value="1" checked> Vrai</label>
        <label><input type="radio" name="ed-answer" value="0"> Faux</label>
      </div>`;
  } else if (info.type === 'qsj') {
    form = `
      ${[1, 2, 3].map((n) => `<input type="text" class="menu-input" id="ed-clue-${n}" placeholder="Indice ${n}${n === 1 ? ' (le plus difficile)' : n === 3 ? ' (le plus facile)' : ''}">`).join('')}
      <p class="hint">Coche la bonne réponse :</p>
      ${choiceInputs(4)}`;
  } else {
    form = `
      <input type="text" class="menu-input" id="ed-question" placeholder="Question">
      <p class="hint">Coche la bonne réponse :</p>
      ${choiceInputs(4)}`;
  }

  const describe = (q) => (info.type === 'qsj' ? q.clues.join(' / ') : q.question);
  const answerText = (q) => (info.type === 'vf' ? (q.answer ? 'Vrai' : 'Faux') : q.choices[q.answer]);

  return `
  <div class="screen menu-screen editor-screen">
    <div class="menu-header">
      <h1 class="title">✏️ Mes questions</h1>
      <p class="subtitle">Elles s'ajoutent aux questions du jeu et restent dans ce navigateur.</p>
    </div>
    <div class="menu-panel">
      <div class="menu-toggle-row">
        ${Object.entries(BANK_INFO).filter(([, b]) => !b.hidden).map(([k, b]) => toggleBtn('editor-bank', `data-bank="${k}"`, k === key, b.label)).join('')}
      </div>
      <p class="hint editor-count">${builtIn} questions intégrées · ${custom.length} ajoutée${custom.length > 1 ? 's' : ''} par toi</p>

      <div class="editor-list">
        ${custom.length ? custom.map((q, i) => `
          <div class="editor-item">
            <span>${escapeHtml(describe(q))} <b>→ ${escapeHtml(answerText(q))}</b></span>
            <button class="player-remove" data-action="editor-delete" data-index="${i}" aria-label="Supprimer">✕</button>
          </div>`).join('') : "<p class=\"hint\">Aucune question ajoutée pour l'instant.</p>"}
      </div>

      <div class="editor-form">
        <p class="field-label">Nouvelle question</p>
        ${form}
        <input type="text" class="menu-input" id="ed-explain" placeholder="Explication affichée après la réponse (facultatif)">
        <p class="editor-msg ${state.editorMsg ? state.editorMsg.type : ''}" role="status">${state.editorMsg ? escapeHtml(state.editorMsg.text) : ''}</p>
        <button class="menu-primary-btn" data-action="editor-add">Ajouter la question</button>
      </div>

      <div class="menu-tools">
        <button class="menu-tool-btn" data-action="editor-export">⬇️ Exporter</button>
        <label class="menu-tool-btn">⬆️ Importer<input type="file" id="editor-import" accept=".json,application/json" hidden></label>
        <button class="menu-tool-btn" data-action="to-menu">← Retour</button>
      </div>
      <p class="hint">« Exporter » crée un fichier à importer sur un autre ordinateur (par exemple celui du vidéoprojecteur).</p>
    </div>
  </div>`;
}

function editorAdd() {
  const key = state.editorBank;
  const type = BANK_INFO[key].type;
  const val = (id) => ((document.getElementById(id) || {}).value || '').trim();
  const checked = document.querySelector('input[name="ed-answer"]:checked');
  const ans = checked ? Number(checked.value) : 0;
  const explain = val('ed-explain');
  let q;

  if (type === 'vf') {
    if (!val('ed-question')) return editorError("Écris l'affirmation.");
    q = { question: val('ed-question'), answer: ans === 1 };
  } else {
    const choices = [0, 1, 2, 3].map((i) => val('ed-choice-' + i));
    if (choices.some((c) => !c)) return editorError('Remplis les 4 réponses.');
    if (type === 'qsj') {
      const clues = [1, 2, 3].map((n) => val('ed-clue-' + n));
      if (clues.some((c) => !c)) return editorError('Écris les 3 indices.');
      q = { clues, choices, answer: ans };
    } else {
      if (!val('ed-question')) return editorError('Écris la question.');
      q = { question: val('ed-question'), choices, answer: ans };
    }
  }
  if (explain) q.explain = explain;
  (state.custom[key] = state.custom[key] || []).push(q);
  saveCustom();
  state.editorMsg = { type: 'ok', text: 'Question ajoutée !' };
  render();
}

function editorError(text) {
  // Pas de render() ici : il viderait les champs déjà remplis.
  const el = document.querySelector('.editor-msg');
  el.className = 'editor-msg ko';
  el.textContent = text;
}

function editorExport() {
  const blob = new Blob([JSON.stringify(state.custom, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'quiz-quest-mes-questions.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function editorImport(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = mergeOldBanks(JSON.parse(reader.result));
      let added = 0;
      let ignored = 0;
      Object.keys(BANK_INFO).forEach((k) => {
        if (!Array.isArray(data[k])) return;
        const list = (state.custom[k] = state.custom[k] || []);
        const known = new Set(list.map((q) => JSON.stringify(q)));
        data[k].forEach((q) => {
          if (!validQuestion(q, k) || known.has(JSON.stringify(q))) { ignored++; return; }
          known.add(JSON.stringify(q));
          list.push(q);
          added++;
        });
      });
      saveCustom();
      const s = added > 1 ? 's' : '';
      state.editorMsg = {
        type: added ? 'ok' : 'ko',
        text: `${added} question${s} importée${s}.` + (ignored ? ` ${ignored} ignorée${ignored > 1 ? 's' : ''} (incomplète ou déjà présente).` : '')
      };
    } catch (e) {
      state.editorMsg = { type: 'ko', text: "Ce fichier n'est pas un export de Quiz Quest." };
    }
    render();
  };
  reader.readAsText(file);
}

// ---------- Vue animateur (2e écran) ----------

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('quizquest') : null;

function publish() {
  if (!channel) return;
  const m = state.match;
  const snap = { screen: state.screen, paused: state.paused, timeLeft: state.timeLeft };
  if (m && state.screen !== 'menu' && state.screen !== 'editor') {
    const round = currentRound();
    Object.assign(snap, {
      round: { title: round.title, icon: round.icon, rules: round.rules(m), index: Math.min(m.r, m.rounds.length - 1), count: m.rounds.length, q: m.q, qCount: round.count(state.match) },
      teams: m.teams.map((t) => ({ name: t.name, color: t.color, score: t.score, joker: t.joker })),
      buzzKeys: CONFIG.BUZZER_KEYS.slice(0, m.teams.length),
      phase: m.phase, answering: m.answering, timedOut: !!m.timedOut,
      players: m.players.map((p) => p && p.name),
      question: m.question, cluesShown: m.cluesShown, disabled: m.disabled, hidden: m.hidden,
      canJoker: canJoker(), canUndo: m.undo.length > 0,
      message: m.message, lit: m.lit, goal: m.goal,
      challengeDue: challengeDue(),
      wheel: m.wheel && (() => {
        const w = wheelView();
        const c = w.cat != null ? CHALLENGES[w.cat] : null;
        return { who: w.who, state: w.state, cat: c && `${c.icon} ${c.label}`, text: w.text, hint: c ? c.list[w.item].hint || '' : '' };
      })()
    });
  }
  channel.postMessage({ type: 'state', state: snap });
}

if (channel) {
  channel.onmessage = (e) => {
    const msg = e.data || {};
    if (msg.type === 'hello') publish();
    if (msg.type === 'command') handleAction(msg.action, msg.data || {});
  };
}

// ---------- Actions ----------

function handleAction(action, data) {
  if (action !== 'answer') SoundEngine.click();
  const s = state.setup;
  switch (action) {
    case 'start-match': startMatch(); break;
    case 'next': next(); break;
    case 'add-time': addTime(); break;
    case 'answer': answer(Number(data.index)); break;
    case 'buzz': buzz(Number(data.team)); break;
    case 'clue': nextClue(); break;
    case 'joker': useJoker(data.team != null ? Number(data.team) : null); break;
    case 'adjust-score': adjustScore(Number(data.team), Number(data.delta)); break;
    case 'toggle-pause': togglePause(); break;
    case 'undo': undo(); break;
    case 'skip': skipQuestion(); break;
    case 'resume-match': resumeMatch(); break;
    case 'ask-quit': state.confirmQuit = true; render(); break;
    case 'cancel-quit': state.confirmQuit = false; render(); break;
    case 'quit':
    case 'to-menu': quitToMenu(); break;
    case 'toggle-sound': SoundEngine.toggleMute(); updateMuteBtn(); if (SoundEngine.isMuted()) { Voice.stop(); endReading(); } render(); break;
    case 'toggle-voice': Voice.toggle(); endReading(); render(); break;

    case 'set-theme': s.theme = data.theme; saveSetup(); render(); break;
    case 'set-level': s.level = data.level; saveSetup(); render(); break;
    case 'set-per-team': s.perTeam = Number(data.count); saveSetup(); render(); break;
    case 'set-time': {
      s.timeMode = data.mode;
      saveSetup();
      const m = state.match;
      // En pause pendant une question : le chrono repart avec la nouvelle durée à la reprise.
      if (state.screen === 'match' && m && (m.phase === 'answer' || m.phase === 'steal')) {
        m.timedOut = false;
        state.timeLeft = state.timerMax = questionDuration();
      }
      render();
      break;
    }
    case 'toggle-round': s.rounds[data.round] = !s.rounds[data.round]; saveSetup(); render(); break;
    case 'toggle-challenges': s.challenges = !wheelOn(); saveSetup(); render(); break;
    case 'set-lang': s.lang = data.lang === 'de' ? 'de' : 'fr'; saveSetup(); render(); break;
    case 'toggle-lang': s.lang = deOn() ? 'fr' : 'de'; saveSetup(); render(); break;
    case 'wheel-skip': if (!state.paused) closeChallenge(false); break;
    case 'add-player': {
      const t = Number(data.team);
      s.teams[t].players.push({ name: '', level: 'petits' });
      saveSetup();
      state.focusAfterRender = `[data-bind="player-name"][data-team="${t}"][data-player="${s.teams[t].players.length - 1}"]`;
      render();
      break;
    }
    case 'add-team':
      if (s.teams.length < CONFIG.MAX_TEAMS) { s.teams.push(newTeam(s.teams)); saveSetup(); render(); }
      break;
    case 'remove-team':
      if (s.teams.length > 2) { s.teams.splice(Number(data.team), 1); saveSetup(); render(); }
      break;
    case 'set-team-color': {
      const t = s.teams[Number(data.team)];
      if (s.teams.some((u) => u !== t && u.color === data.color)) break;
      // le nom suit la couleur tant qu'il n'a pas été changé à la main
      if (!t.name.trim() || t.name === teamDefaultName(t.color)) t.name = teamDefaultName(data.color);
      t.color = data.color;
      saveSetup();
      render();
      break;
    }
    case 'set-character':
      s.characters = s.characters.slice();
      s.characters[Number(data.side)] = data.kind;
      saveSetup();
      if (Scene3D.isReady()) Scene3D.setCharacters(s.characters);
      render();
      break;
    case 'remove-player': s.teams[Number(data.team)].players.splice(Number(data.player), 1); saveSetup(); render(); break;
    case 'toggle-player-level': {
      const p = s.teams[Number(data.team)].players[Number(data.player)];
      p.level = p.level === 'petits' ? 'grands' : 'petits';
      saveSetup();
      render();
      break;
    }

    case 'open-presenter': window.open('presenter.html', 'quizquest-presenter', 'width=900,height=700'); break;
    case 'open-editor': state.screen = 'editor'; state.editorMsg = null; render(); break;
    case 'editor-bank': state.editorBank = data.bank; state.editorMsg = null; render(); break;
    case 'editor-add': editorAdd(); break;
    case 'editor-delete': state.custom[state.editorBank].splice(Number(data.index), 1); saveCustom(); render(); break;
    case 'editor-export': editorExport(); break;
    case 'noop': break;
  }
}

const app = document.getElementById('app');

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  handleAction(btn.dataset.action, btn.dataset);
});

app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.bind === 'team-name') state.setup.teams[Number(el.dataset.team)].name = el.value;
  else if (el.dataset.bind === 'player-name') state.setup.teams[Number(el.dataset.team)].players[Number(el.dataset.player)].name = el.value;
  else return;
  saveSetup();
});

app.addEventListener('change', (e) => {
  if (e.target.id === 'editor-import' && e.target.files[0]) editorImport(e.target.files[0]);
});

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}

document.addEventListener('keydown', (e) => {
  // e.repeat : une touche restée enfoncée ne doit pas enchaîner les étapes.
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.repeat) { if (e.target.tagName !== 'INPUT') e.preventDefault(); return; }
  if (e.target.tagName === 'INPUT') {
    // Entrée dans un prénom : ajoute directement le joueur suivant.
    if (e.key === 'Enter' && e.target.dataset.bind === 'player-name') {
      handleAction('add-player', { team: e.target.dataset.team });
    }
    return;
  }
  const key = e.key.toLowerCase();
  if (key === 'f') { toggleFullscreen(); return; }
  if ((key === 'escape' || key === 'p') && isPlaying()) { togglePause(); return; }
  if (key === 'v' && isPlaying()) { Voice.toggle(); endReading(); render(); return; }
  if (state.paused) return;

  if (key === 'enter' || key === ' ') {
    if (isPlaying()) { e.preventDefault(); next(); }
    return;
  }
  if (state.screen !== 'match') return;
  const n = ['1', '2', '3', '4'].indexOf(key);
  if (n !== -1 && n < state.match.question.choices.length) answer(n);
  else if (key === 'i') nextClue();
  else if (key === 't' || key === '+') addTime();
  else if (key === 'j') useJoker(null);
  else if (key === 's') skipQuestion();
  else if (key === 'z') undo();
  else if (key === 'r') Voice.replay();
  else if (CONFIG.BUZZER_KEYS.indexOf(key) !== -1 && CONFIG.BUZZER_KEYS.indexOf(key) < state.match.teams.length) buzz(CONFIG.BUZZER_KEYS.indexOf(key));
});

const muteBtn = document.getElementById('mute-toggle');
function updateMuteBtn() {
  muteBtn.textContent = SoundEngine.isMuted() ? '🔇' : '🔊';
}
muteBtn.addEventListener('click', () => {
  SoundEngine.toggleMute();
  updateMuteBtn();
  if (SoundEngine.isMuted()) { Voice.stop(); endReading(); }
  if (!SoundEngine.isMuted()) SoundEngine.click();
});
updateMuteBtn();
document.getElementById('fullscreen-toggle').addEventListener('click', toggleFullscreen);

window.addEventListener('pagehide', () => { if (isPlaying()) saveMatch(); });

render();

if (Scene3D.isAvailable()) {
  Scene3D.setCharacters(state.setup.characters);
  Scene3D.init(document.getElementById('scene3d-root')).then((ok) => {
    if (ok && state.match && state.screen !== 'menu') {
      Scene3D.setTeams(state.match.teams);
      Scene3D.setColor(currentRound().color);
      syncScene();
    }
    render();
  });
}
