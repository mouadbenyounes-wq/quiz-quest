// Effets sonores synthétisés via l'API Web Audio (sans fichier audio),
// sauf le buzzer et les applaudissements (assets/sons/). L'AudioContext est créé/réveillé
// au premier appel, qui a toujours lieu dans un clic utilisateur (voir game.js).

const SoundEngine = (() => {
  let ctx = null;
  let muted = localStorage.getItem('quizquest_muted') === '1';

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ freq, duration = 0.15, type = 'sine', delay = 0, gain = 0.2, glideTo = null }) {
    if (muted) return;
    const c = getCtx();
    const start = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (glideTo) osc.frequency.linearRampToValueAtTime(glideTo, start + duration);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(g).connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  // Bruitages enregistrés (assets/sons/, générés avec ElevenLabs) : le buzzer,
  // les applaudissements et les sons de bonne / mauvaise réponse.
  // Si un fichier ne se lit pas, on garde le son synthétisé.
  const SAMPLES = {
    buzzer: ['buzzer'],
    applause: ['applaudissements'],
    correct: ['bonne_reponse'],
    wrong: ['mauvaise_reponse']
  };
  const VOLUME = { buzzer: 0.7, applause: 0.55, correct: 0.6, wrong: 0.5 };
  function sample(kind, fallback) {
    if (muted) return;
    const names = SAMPLES[kind];
    const a = new Audio('assets/sons/' + names[Math.floor(Math.random() * names.length)] + '.mp3');
    a.volume = VOLUME[kind];
    const p = a.play();
    if (p && p.catch) p.catch(() => { if (fallback) fallback(); });
  }

  return {
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      localStorage.setItem('quizquest_muted', muted ? '1' : '0');
      return muted;
    },
    click() {
      tone({ freq: 440, duration: 0.06, type: 'square', gain: 0.1 });
    },
    correct() {
      sample('correct', () => {
        tone({ freq: 523.25, duration: 0.1, type: 'triangle', gain: 0.18 });
        tone({ freq: 783.99, duration: 0.15, delay: 0.1, type: 'triangle', gain: 0.18 });
      });
    },
    wrong() {
      // Volontairement doux : on ne veut pas que l'enfant se sente mal.
      sample('wrong', () => {
        tone({ freq: 392, duration: 0.18, type: 'triangle', gain: 0.14, glideTo: 330 });
        tone({ freq: 330, duration: 0.22, delay: 0.16, type: 'triangle', gain: 0.12 });
      });
    },
    buzz() {
      sample('buzzer', () => {
        tone({ freq: 660, duration: 0.12, type: 'square', gain: 0.12 });
        tone({ freq: 880, duration: 0.18, delay: 0.1, type: 'square', gain: 0.12 });
      });
    },
    applause() {
      sample('applause');
    },
    lantern() {
      [1046.5, 1318.5, 1568].forEach((f, i) =>
        tone({ freq: f, duration: 0.3, delay: i * 0.07, type: 'sine', gain: 0.08 }));
    },
    wheelTick() {
      tone({ freq: 1400, duration: 0.03, type: 'square', gain: 0.05 });
    },
    tick() {
      tone({ freq: 880, duration: 0.04, type: 'sine', gain: 0.06 });
    },
    levelUp() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone({ freq: f, duration: 0.15, delay: i * 0.12, type: 'triangle', gain: 0.2 }));
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone({ freq: f, duration: 0.25, delay: i * 0.15, type: 'triangle', gain: 0.22 }));
    }
  };
})();
