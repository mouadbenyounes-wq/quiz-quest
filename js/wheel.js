// Roue des challenges (affichage seulement ; la logique est dans game.js).
// Le nœud est gardé en mémoire et remis dans #app après chaque rendu :
// render() remplace tout le HTML, mais la roue continue de tourner sans à-coup.

const Wheel = (() => {
  const N = CHALLENGES.length;
  const SEG = 360 / N;
  const R = 100;
  let node = null;
  let openId = null;
  let angle = 0;      // rotation actuelle du disque (degrés, sens horaire)
  let raf = 0;
  let timer = 0;

  const esc = (str) => {
    const d = document.createElement('div');
    d.textContent = str == null ? '' : String(str);
    return d.innerHTML.replace(/"/g, '&quot;');
  };
  const pt = (deg, r) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  };

  // Les parts : la part i va de i*SEG à (i+1)*SEG, en partant du haut.
  function disc() {
    const parts = CHALLENGES.map((c, i) => {
      const a0 = i * SEG, a1 = (i + 1) * SEG, mid = a0 + SEG / 2;
      const name = c.short || c.label;
      const words = name.length > 9 && name.includes(' ')
        ? [name.slice(0, name.indexOf(' ')), name.slice(name.indexOf(' ') + 1)]
        : [name];
      const label = words.map((w, k) => `<tspan x="0" dy="${k ? 9 : 0}">${esc(w)}</tspan>`).join('');
      return `<path d="M0 0 L${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} Z" fill="${c.color}" stroke="#fff6d8" stroke-width="1.5"/>
        <g transform="rotate(${mid})">
          <text class="wheel-emoji" y="-74" text-anchor="middle" dominant-baseline="middle">${c.icon}</text>
          <text class="wheel-label" y="${words.length > 1 ? -52 : -47}" text-anchor="middle" dominant-baseline="middle">${label}</text>
        </g>`;
    }).join('');
    return `<svg class="wheel-svg" viewBox="-112 -118 224 230" aria-hidden="true">
      <circle r="${R + 7}" fill="#6b3f12" stroke="#ffcf5c" stroke-width="4"/>
      <g class="wheel-disc">${parts}</g>
      ${CHALLENGES.map((c, i) => `<circle cx="${pt(i * SEG, R + 3.5).split(' ')[0]}" cy="${pt(i * SEG, R + 3.5).split(' ')[1]}" r="2.4" fill="#fff6d8"/>`).join('')}
      <circle r="17" fill="#ffcf5c" stroke="#6b3f12" stroke-width="3"/>
      <text class="wheel-hub" y="1" text-anchor="middle" dominant-baseline="middle">🌙</text>
      <path class="wheel-pointer" d="M-11 -118 L11 -118 L0 -94 Z" fill="#fff6d8" stroke="#6b3f12" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`;
  }

  function setAngle(a) {
    angle = a;
    const g = node && node.querySelector('.wheel-disc');
    if (g) g.setAttribute('transform', `rotate(${a})`);
  }

  // w : { id, team, color, who, state: 'ready' | 'spinning' | 'done', cat, text, rest }
  function sync(w) {
    if (!w) {
      if (openId !== null) { cancelAnimationFrame(raf); clearTimeout(timer); openId = null; }
      if (node) node.remove();
      return null;
    }
    if (!node) {
      node = document.createElement('div');
      node.className = 'wheel-overlay';
    }
    if (openId !== w.id) {
      openId = w.id;
      node.innerHTML = `<div class="wheel-panel">
        <h2 class="wheel-title">🎡 Roue des challenges</h2>
        <p class="wheel-who"></p>
        <div class="wheel-body">${disc()}<div class="wheel-result"></div></div>
        <div class="wheel-actions"></div>
      </div>`;
      setAngle(w.state === 'done' && w.rest != null ? w.rest : angle);
    }
    node.style.setProperty('--team-color', w.color);
    const de = w.de; // mode Français + Allemand : la traduction sous le français
    node.querySelector('.wheel-title').innerHTML = `🎡 Roue des challenges${de ? '<span class="de" lang="de">Glücksrad der Challenges</span>' : ''}`;
    node.querySelector('.wheel-who').innerHTML = `Défi pour <b>${esc(w.who)}</b>${de ? `<span class="de" lang="de">Challenge für ${esc(w.who)}</span>` : ''}`;
    const c = w.cat != null ? CHALLENGES[w.cat] : null;
    node.classList.toggle('done', w.state === 'done');
    // Les animations d'apparition ne jouent qu'une fois : remettre le nœud dans la page
    // après un rendu les relancerait (la roue clignoterait).
    const key = w.id + w.state + (de ? 'de' : '');
    if (node.dataset.key !== key) {
      node.dataset.key = key;
      node.classList.remove('settled');
      clearTimeout(node.settleTimer);
      node.settleTimer = setTimeout(() => node.classList.add('settled'), 700);
    } else if (node.querySelector('.wheel-result').innerHTML) return node;
    node.querySelector('.wheel-result').innerHTML = w.state === 'done' && c
      ? `<span class="wheel-chip" style="--chip:${c.color}">${c.icon} ${esc(c.label)}${de && de.label ? ` · ${esc(de.label)}` : ''}</span><p class="wheel-text">${esc(w.text)}${de && de.text ? `<span class="de" lang="de">${esc(de.text)}</span>` : ''}</p>`
      : '';
    node.querySelector('.wheel-actions').innerHTML =
      w.state === 'ready' ? `<button class="btn-primary" data-action="next">Tourner la roue ▶</button>
          <button class="btn-secondary" data-action="wheel-skip">Pas de challenge</button>`
      : w.state === 'done' ? `<button class="btn-primary" data-action="next">Challenge réussi ! 👏</button>
          <button class="btn-secondary" data-action="wheel-skip">Passer</button>`
      : '';
    return node;
  }

  // Fait tourner la roue pour que le pointeur (en haut) tombe à `center` degrés du disque.
  // Renvoie la position finale (0-360) pour pouvoir la remettre après un rechargement.
  function spin(center, ms, onDone) {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    const rest = (360 - center) % 360;
    const from = angle;
    const target = Math.ceil(from / 360) * 360 + 360 * 5 + rest;
    const t0 = performance.now();
    let seg = Math.floor(from / SEG);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      setAngle(rest);
      onDone();
    };
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const a = from + (target - from) * (1 - Math.pow(1 - k, 4));
      setAngle(a);
      const s = Math.floor(a / SEG);
      if (s !== seg) { seg = s; SoundEngine.wheelTick(); }
      if (k < 1) raf = requestAnimationFrame(step);
      else finish();
    };
    raf = requestAnimationFrame(step);
    timer = setTimeout(finish, ms + 400); // onglet en arrière-plan : pas d'images, on finit quand même
    return rest;
  }

  return { sync, spin, SEG };
})();
