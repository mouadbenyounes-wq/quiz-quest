// Vue animateur : à ouvrir sur l'écran du portable pendant que la fenêtre
// principale du jeu est sur le vidéoprojecteur. Elle montre la bonne réponse
// et l'explication avant tout le monde, et pilote le jeu à distance.
// Les deux fenêtres communiquent via BroadcastChannel (même ordinateur).

(function () {
  const root = document.getElementById('root');
  const channel = new BroadcastChannel('quizquest');
  let s = null;

  const esc = (str) => {
    const d = document.createElement('div');
    d.textContent = str == null ? '' : String(str);
    return d.innerHTML;
  };

  function send(action, data) {
    channel.postMessage({ type: 'command', action, data: data || {} });
  }

  function timerText() {
    return s.timeLeft != null ? ` · ⏱ ${s.timeLeft}s` : '';
  }

  function scoreButtons(off) {
    return s.teams.map((t, i) => `<span class="adjust">${esc(t.name)}
      <button data-a="adjust-score" data-team="${i}" data-delta="-1" ${off} aria-label="Retirer un point">−1</button>
      <button data-a="adjust-score" data-team="${i}" data-delta="1" ${off} aria-label="Ajouter un point">+1</button></span>`).join('');
  }

  function render() {
    if (!s || s.screen === 'menu' || s.screen === 'editor' || !s.teams) {
      root.innerHTML = `<div class="waiting"><h1>📺 Vue animateur</h1>
        <p class="muted">Le jeu est au menu. Lance le match dans la fenêtre principale.</p></div>`;
      return;
    }

    const teams = `<div class="teams">${s.teams.map((t, i) => `
      <div class="team ${s.answering === i && s.phase !== 'reveal' ? 'active' : ''}" style="--c:${t.color}">
        <b>${esc(t.name)}</b>
        <span class="score">${t.score}</span>
        ${s.players && s.players[i] ? `<div class="muted">🙋 ${esc(s.players[i])}</div>` : ''}
        <div class="muted">${t.joker ? '🃏 joker dispo' : 'joker utilisé'}</div>
      </div>`).join('')}</div>`;

    const head = `<div class="bar">
      <div>
        <h1>${s.round.icon} Manche ${s.round.index + 1}/${s.round.count} · ${esc(s.round.title)}</h1>
        <div class="muted">${s.screen === 'match' ? `Question ${s.round.q + 1} / ${s.round.qCount}` : ''}
          · <i class="fanous"></i> ${s.lit}/${s.goal} lanternes <span id="timer">${timerText()}</span> ${s.paused ? ' · ⏸ EN PAUSE' : ''}</div>
      </div>
      ${teams}
    </div>`;

    if (s.screen === 'roundintro') {
      root.innerHTML = head + `<div class="card"><p>${esc(s.round.rules)}</p></div>
        <div class="controls"><button class="primary" data-a="next" ${s.paused ? 'disabled' : ''}>C'est parti ! (Entrée)</button>
        <button data-a="toggle-pause">${s.paused ? 'Reprendre' : 'Pause'}</button></div>`;
      return;
    }

    if (s.screen === 'result') {
      root.innerHTML = head + `<div class="card"><h1>Match terminé !</h1>
        <p>${s.lit >= s.goal ? 'Toute la salle est illuminée : tout le monde a gagné !' : `Lanternes allumées : ${s.lit} sur ${s.goal}.`}</p></div>
        <div class="controls">${scoreButtons('')}
        <button class="primary" data-a="start-match">Revanche</button><button data-a="to-menu">Menu</button></div>`;
      return;
    }

    if (s.wheel) {
      const w = s.wheel;
      const off = s.paused ? 'disabled' : '';
      root.innerHTML = head + `<div class="card">
          <h1>🎡 Roue des challenges</h1>
          <p>Défi pour <b>${esc(w.who)}</b></p>
          ${w.state === 'ready' ? '<p class="muted">La roue est prête : lance-la quand tout le monde regarde.</p>' : ''}
          ${w.state === 'spinning' ? '<p class="muted">La roue tourne…</p>' : ''}
          ${w.state === 'done' ? `<p class="msg">${esc(w.cat)}</p><p class="question">${esc(w.text)}</p>${w.hint ? `<p class="explain">💡 Réponse attendue : ${esc(w.hint)}</p>` : ''}` : ''}
        </div>
        <div class="controls">
          ${w.state === 'ready' ? `<button class="primary" data-a="next" ${off}>Tourner la roue <kbd>Entrée</kbd></button><button data-a="wheel-skip" ${off}>Pas de challenge <kbd>S</kbd></button>` : ''}
          ${w.state === 'done' ? `<button class="primary" data-a="next" ${off}>Challenge réussi 👏 <kbd>Entrée</kbd></button><button data-a="wheel-skip" ${off}>Passer <kbd>S</kbd></button>` : ''}
          <button data-a="toggle-pause">${s.paused ? 'Reprendre' : 'Pause'}</button>
          ${scoreButtons(off)}
        </div>`;
      return;
    }

    const q = s.question;
    const answering = !s.paused && (s.phase === 'answer' || s.phase === 'steal');
    const off = s.paused ? 'disabled' : '';
    const clues = q.clues ? `<ol class="clues">${q.clues.map((c, i) => `<li class="${i < s.cluesShown ? '' : 'hidden'}">${esc(c)}${i < s.cluesShown ? '' : ' (pas encore affiché)'}</li>`).join('')}</ol>` : '';
    const choices = q.choices.map((c, i) => {
      const off = s.disabled.includes(i) || s.hidden.includes(i);
      return `<button data-a="answer" data-index="${i}" class="${i === q.answer ? 'good' : ''} ${off ? 'off' : ''}"
        ${!answering || off ? 'disabled' : ''}>${'ABCD'[i]}. ${esc(c)} ${i === q.answer ? '✅' : ''}</button>`;
    }).join('');

    root.innerHTML = head + `
      <div class="card">
        <div class="msg">${esc(s.message && s.message.text)}</div>
        <p class="question">${esc(q.question)}</p>
        ${clues}
        <div class="choices">${choices}</div>
        ${q.explain ? `<p class="explain">💡 ${esc(q.explain)}</p>` : ''}
      </div>
      <div class="controls">
        ${s.phase === 'buzz' ? s.teams.map((t, i) => `<button class="primary" data-a="buzz" data-team="${i}" ${off}>🔔 ${esc(t.name)} a buzzé</button>`).join('') : ''}
        ${q.clues ? `<button data-a="clue" ${answering && s.phase === 'answer' && s.cluesShown < q.clues.length ? '' : 'disabled'}>Indice suivant <kbd>I</kbd></button>` : ''}
        <button data-a="joker" ${!s.paused && s.canJoker ? '' : 'disabled'}>Joker 50/50 <kbd>J</kbd></button>
        <button data-a="add-time" ${answering && s.timeLeft != null ? '' : 'disabled'}>+10 s <kbd>T</kbd></button>
        <button class="primary" data-a="next" ${!s.paused && (s.phase === 'reveal' || s.phase === 'missed' || s.phase === 'announce' || s.timedOut) ? '' : 'disabled'}>${s.phase === 'missed' ? `Donner la main à ${esc(s.teams[(s.answering + 1) % s.teams.length].name)}` : s.phase === 'announce' ? 'Voir la réponse' : s.phase === 'reveal' && s.challengeDue ? '🎡 Roue des challenges' : 'Suivant'} <kbd>Entrée</kbd></button>
        <button data-a="toggle-pause">${s.paused ? 'Reprendre' : 'Pause'}</button>
        <button data-a="skip" ${s.paused || s.phase === 'reveal' ? 'disabled' : ''}>Passer la question <kbd>S</kbd></button>
        <button data-a="undo" ${s.paused || !s.canUndo ? 'disabled' : ''}>↩ Annuler <kbd>Z</kbd></button>
        ${scoreButtons(off)}
      </div>
      <p class="muted">Clic sur une réponse = l'équipe qui a la main répond. Clavier : <kbd>1</kbd>-<kbd>4</kbd> (A-D) <kbd>Entrée</kbd> <kbd>T</kbd> +10 s <kbd>I</kbd> <kbd>J</kbd> <kbd>A</kbd>/<kbd>L</kbd> buzzer <kbd>P</kbd> pause.</p>`;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    send(b.dataset.a, { index: b.dataset.index, team: b.dataset.team, delta: b.dataset.delta });
  });

  document.addEventListener('keydown', (e) => {
    if (!s || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const n = ['1', '2', '3', '4'].indexOf(k);
    if (n !== -1) send('answer', { index: n });
    else if (k === 'enter' || k === ' ') { e.preventDefault(); send('next'); }
    else if (k === 'i') send('clue');
    else if (k === 't' || k === '+') send('add-time');
    else if (k === 'j') send('joker');
    else if (s.buzzKeys && s.buzzKeys.includes(k)) send('buzz', { team: s.buzzKeys.indexOf(k) });
    else if (k === 's') send('skip');
    else if (k === 'z') send('undo');
    else if (k === 'p' || k === 'escape') send('toggle-pause');
  });

  channel.onmessage = (e) => {
    if (e.data && e.data.type === 'state') {
      const prev = s;
      s = e.data.state;
      // Le chrono envoie un état chaque seconde : si rien d'autre n'a changé, on
      // ne met à jour que le compteur, pour ne pas remplacer les boutons sous la souris.
      const sameExceptTimer = prev && JSON.stringify({ ...prev, timeLeft: 0 }) === JSON.stringify({ ...s, timeLeft: 0 });
      const t = document.getElementById('timer');
      if (sameExceptTimer && t) t.textContent = timerText();
      else render();
    }
  };
  channel.postMessage({ type: 'hello' });
})();
