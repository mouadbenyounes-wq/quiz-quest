// Voix du présentateur : des MP3 enregistrés à l'avance avec ElevenLabs (voix « Vieux sage - Quiz Quest »),
// un fichier par question, par indice et par petite phrase (assets/voix/<id>.mp3).
// Si un fichier manque (question ajoutée dans l'éditeur…), le jeu continue en silence.
const Voice = (() => {
  let off = localStorage.getItem('quizquest_voice_off') === '1';
  let audio = null;
  let timer = null;
  let last = null;
  let queue = null; // lecture en chaîne (question puis propositions)

  // Le présentateur 3D fait ses gestes de parole tant qu'un fichier joue.
  const talk = (on) => { if (typeof Scene3D !== 'undefined') Scene3D.setTalking(on); };

  function stop() {
    queue = null;
    clearTimeout(timer);
    if (audio) { audio.pause(); audio = null; }
    talk(false);
  }

  function say(id, delay = 0) {
    stop();
    if (!id) return;
    last = [id];
    if (off || SoundEngine.isMuted()) return;
    play(id, delay, null);
  }

  function play(id, delay, onEnd) {
    const a = new Audio(`assets/voix/${id}.mp3`);
    audio = a;
    let done = false;
    const end = () => {
      if (audio !== a || done) return;
      done = true;
      talk(false);
      if (onEnd) onEnd();
    };
    // Les répliques des participants (enfant_…) ne font pas parler le présentateur.
    const host = !id.startsWith('enfant_');
    a.onplaying = () => { if (audio === a && host) talk(true); };
    a.onended = a.onerror = end;
    a.onpause = () => { if (audio === a && !a.ended) talk(false); };
    timer = setTimeout(() => { if (audio === a) a.play().catch(end); }, delay);
  }

  // Joue plusieurs fichiers à la suite, puis appelle onDone (tout de suite si la voix est coupée).
  // Si on coupe (stop, une autre réplique…), onDone n'est jamais appelé.
  function sayAll(ids, delay = 0, onDone = null) {
    stop();
    ids = ids.filter(Boolean);
    last = ids;
    if (!ids.length || off || SoundEngine.isMuted()) { if (onDone) onDone(); return; }
    const q = { ids, i: 0, onDone };
    queue = q;
    const next = () => {
      if (queue !== q) return;
      if (q.i >= q.ids.length) { queue = null; if (onDone) onDone(); return; }
      play(q.ids[q.i++], q.i === 1 ? delay : 250, next);
    };
    next();
  }

  // Répliques après une réponse, au hasard, mais jamais une des 7 dernières entendues.
  const ids = (name, n) => Array.from({ length: n }, (_, i) => name + '_' + (i + 1));
  const LINES = {
    correct: ids('correct', 10),
    missed: ['missed', ...ids('wrong', 9)],   // l'autre équipe va essayer
    learn: ['learn', ...ids('wrong', 9)]      // plus personne n'essaie
  };
  const heard = [];
  function sayLine(kind, delay) {
    const recent = heard.filter((id) => LINES[kind].includes(id)).slice(-7);
    const pool = LINES[kind].filter((id) => !recent.includes(id));
    const id = pool[Math.floor(Math.random() * pool.length)];
    heard.push(id);
    say(id, delay);
  }

  const idFor = (text) => (typeof VOICE_INDEX !== 'undefined' && VOICE_INDEX[text]) || null;
  const choiceId = (text) => (typeof VOICE_CHOICES !== 'undefined' && VOICE_CHOICES[text]) || null;

  // La question puis « Réponse A … » pour chaque proposition, dans l'ordre affiché.
  // Les propositions ne sont lues que si toutes ont leur fichier (pas les Vrai / Faux).
  function sayQuestion(text, choices, delay, onDone) {
    const ids = [idFor(text)];
    if (choices && choices.length && choices.every(choiceId)) {
      choices.forEach((c, i) => ids.push('lettre_' + 'abcd'[i], choiceId(c)));
    }
    sayAll(ids, delay, onDone);
  }

  return {
    say,
    sayAll,
    choiceId,
    sayLine,
    stop,
    sayText: (text, delay) => say(idFor(text), delay),
    sayQuestion,
    // R : relit tout ; si la lecture du début de question n'était pas finie, le chrono attend encore la fin.
    replay: () => { if (last) sayAll(last, 0, queue && queue.onDone); },
    isOff: () => off,
    toggle() {
      off = !off;
      localStorage.setItem('quizquest_voice_off', off ? '1' : '0');
      if (off) stop();
      return off;
    }
  };
})();
