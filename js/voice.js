// Voix du présentateur : des MP3 enregistrés à l'avance avec ElevenLabs (voix « Vieux sage - Quiz Quest »),
// un fichier par question, par indice et par petite phrase (assets/voix/<id>.mp3).
// Si un fichier manque (question ajoutée dans l'éditeur…), le jeu continue en silence.
const Voice = (() => {
  let off = localStorage.getItem('quizquest_voice_off') === '1';
  let audio = null;
  let timer = null;
  let last = null;

  // Le présentateur 3D fait ses gestes de parole tant qu'un fichier joue.
  const talk = (on) => { if (typeof Scene3D !== 'undefined') Scene3D.setTalking(on); };

  function stop() {
    clearTimeout(timer);
    if (audio) { audio.pause(); audio = null; }
    talk(false);
  }

  function say(id, delay = 0) {
    stop();
    if (!id) return;
    last = id;
    if (off || SoundEngine.isMuted()) return;
    const a = new Audio(`assets/voix/${id}.mp3`);
    audio = a;
    a.onplaying = () => { if (audio === a) talk(true); };
    a.onended = a.onpause = a.onerror = () => { if (audio === a) talk(false); };
    timer = setTimeout(() => { if (audio === a) a.play().catch(() => {}); }, delay);
  }

  const idFor = (text) => (typeof VOICE_INDEX !== 'undefined' && VOICE_INDEX[text]) || null;

  return {
    say,
    stop,
    sayText: (text, delay) => say(idFor(text), delay),
    replay: () => say(last),
    isOff: () => off,
    toggle() {
      off = !off;
      localStorage.setItem('quizquest_voice_off', off ? '1' : '0');
      if (off) stop();
      return off;
    }
  };
})();
