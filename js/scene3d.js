// Scène 3D construite avec Three.js : une salle aux arcades au centre de
// laquelle flotte la Lanterne du Savoir, qui pose les questions. Autour,
// les lanternes de la salle s'allument une à une (objectif commun).
//
// Au centre se tient l'animateur (assets/presentateur/), un
// personnage en tenue traditionnelle créé avec Meshy AI. La version
// presentateur-anime.glb a un squelette et 6 animations Meshy (attente,
// parole, salut, applaudissements, encouragement, victoire). Si elle ne se
// charge pas, on prend presentateur.glb (sans squelette, animé en code) ;
// et si rien ne se charge, la lanterne reste seule au centre.
// Les lanternes sont construites en code ; le sol et les colonnes viennent
// du pack CC0 "Mini Arena" de Kenney.
//
// Ce module ne connaît rien du quiz : game.js l'appelle pour changer la
// couleur de la lanterne, la faire réagir, allumer le podium de l'équipe
// dont c'est le tour et allumer les lanternes de la salle.
//
// Important : le chargement des fichiers .glb passe par fetch(), ce que les
// navigateurs bloquent pour une page ouverte en double-clic (file://). Il faut
// donc servir le dossier via un petit serveur local — voir README.md.

const Scene3D = (() => {
  const PACKS = {
    arena: 'assets/kenney-mini-arena/',
    host: 'assets/presentateur/'
  };

  const GOLD = 0xd4a63a;

  let renderer, scene, camera;
  let container = null;
  let tileSize = 2;
  let lantern = null;   // { group, glassMat, flameMat, light, color, anim }
  let podiums = [];     // [{ group, topMat, light, color }]
  let hallSlots = [];   // positions [x, z] des lanternes de la salle
  let hallLanterns = []; // lanternes construites (allumées ou non)
  let host = null;      // l'animateur : { group, uniforms, anim } ou { group, mixer, actions, current, backAt }
  let hemi = null;
  let activeTeam = null;
  let ready = false;
  let lastTick = 0;

  const cache = new Map();
  const loader = (typeof THREE !== 'undefined' && THREE.GLTFLoader) ? new THREE.GLTFLoader() : null;

  function loadModel(pack, file) {
    const key = pack + '/' + file;
    if (cache.has(key)) return Promise.resolve(cache.get(key));
    return new Promise((resolve, reject) => {
      loader.load(PACKS[pack] + file, (gltf) => {
        cache.set(key, gltf.scene);
        resolve(gltf.scene);
      }, undefined, reject);
    });
  }

  function cloneTinted(source, color) {
    const clone = source.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        if (color != null) child.material.color.set(color);
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }

  function boxSize(obj) {
    const size = new THREE.Vector3();
    new THREE.Box3().setFromObject(obj).getSize(size);
    return size;
  }

  function cloneScaledToHeight(source, color, targetHeight) {
    const model = cloneTinted(source, color);
    const h = boxSize(model).y || targetHeight;
    model.scale.setScalar(targetHeight / h);
    return model;
  }

  function metal(color = GOLD) {
    return new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.35 });
  }

  // ---------- Lanterne du Savoir (construite en code) ----------

  function buildLantern(color, H = tileSize * 1.45, withLight = true) {
    const R = H * 0.22;          // rayon du corps
    const group = new THREE.Group();
    const gold = metal();

    // Pied
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.75, R * 0.95, H * 0.06, 6), gold);
    foot.position.y = H * 0.03;
    group.add(foot);
    const footRing = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R * 0.8, H * 0.06, 6), gold);
    footRing.position.y = H * 0.09;
    group.add(footRing);

    // Verre coloré (corps hexagonal légèrement évasé vers le haut)
    const glassH = H * 0.42;
    const glassMat = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.55,
      transparent: true, opacity: 0.82, roughness: 0.25, side: THREE.DoubleSide
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.05, R * 0.9, glassH, 6, 1, true), glassMat);
    glass.position.y = H * 0.12 + glassH / 2;
    group.add(glass);

    // Montants dorés aux 6 coins
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(R * 0.08, glassH, R * 0.08), gold);
      const r = R * 0.98;
      bar.position.set(Math.sin(a) * r, glass.position.y, Math.cos(a) * r);
      bar.rotation.y = a;
      group.add(bar);
    }
    // Bandeaux dorés haut / milieu / bas du verre
    [0.12, 0.12 + 0.21, 0.12 + 0.42].forEach((y, i) => {
      const rad = i === 2 ? R * 1.08 : (i === 1 ? R * 1.0 : R * 0.93);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, H * 0.025, 6), gold);
      band.position.y = H * y;
      group.add(band);
    });

    // Flamme intérieure + lumière
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfff1b8 });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(R * 0.28, 16, 12), flameMat);
    flame.scale.y = 1.5;
    flame.position.y = glass.position.y - glassH * 0.08;
    group.add(flame);
    let light = null;
    if (withLight) {
      light = new THREE.PointLight(color, 1.6, tileSize * 4.5, 2);
      light.position.y = flame.position.y;
      group.add(light);
    }

    // Toit en pointe (6 pans) + petit dôme
    const roofY = H * 0.12 + glassH;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(R * 1.18, H * 0.2, 6), gold);
    roof.position.y = roofY + H * 0.1;
    group.add(roof);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(R * 0.22, 16, 12), gold);
    dome.position.y = roofY + H * 0.21;
    group.add(dome);

    // Croissant au sommet
    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(R * 0.28, R * 0.06, 8, 24, Math.PI * 1.35),
      metal(0xffd75e)
    );
    crescent.position.y = roofY + H * 0.33;
    crescent.rotation.z = Math.PI * 0.82;
    group.add(crescent);

    group.traverse((c) => { if (c.isMesh) c.castShadow = true; });
    scene.add(group);

    return { group, glassMat, flame, flameMat, light, color: new THREE.Color(color), anim: null, baseY: tileSize * 0.25 };
  }

  function setLanternColor(color) {
    if (!lantern) return;
    lantern.color.set(color);
    lantern.glassMat.color.set(color);
    lantern.glassMat.emissive.set(color);
    if (lantern.light) lantern.light.color.set(color);
  }

  function startAnim(type, duration) {
    if (!lantern) return;
    lantern.anim = { type, start: performance.now(), duration };
  }

  function updateLantern(now) {
    if (!lantern) return;
    const t = now / 1000;
    let y = LANTERN_Y() + Math.sin(t * 1.6) * tileSize * 0.05;
    let rotY = t * 0.35;
    let offsetX = 0;
    let scale = 1;
    let glow = 0.55 + Math.sin(t * 3.1) * 0.06;
    let lightI = 1.6 + Math.sin(t * 3.1) * 0.15;
    let opacity = 0.82;

    const a = lantern.anim;
    if (a) {
      const p = Math.min((now - a.start) / a.duration, 1);
      const bell = Math.sin(p * Math.PI);
      if (a.type === 'talk') {
        scale = 1 + bell * 0.07;
      } else if (a.type === 'happy') {
        rotY += p * Math.PI * 2;
        y += bell * tileSize * 0.25;
        glow += bell * 0.9;
        lightI += bell * 3;
      } else if (a.type === 'sad') {
        offsetX = Math.sin(p * Math.PI * 6) * (1 - p) * tileSize * 0.1;
        glow -= bell * 0.4;
        lightI -= bell * 1.2;
      } else if (a.type === 'finale') {
        rotY += p * Math.PI * 4;
        y += bell * tileSize * 0.4;
        scale = 1 + bell * 0.25;
        glow += 1.2 * bell;
        lightI += 4 * bell;
      }
      if (p >= 1) lantern.anim = null;
    }

    lantern.group.position.set(offsetX, y, -tileSize * 0.2);
    lantern.group.visible = !host;
    lantern.group.rotation.y = rotY;
    lantern.group.scale.setScalar(scale * LANTERN_SCALE());
    lantern.glassMat.emissiveIntensity = glow;
    lantern.glassMat.opacity = opacity;
    lantern.light.intensity = Math.max(0.2, lightI);
  }

  // ---------- L'animateur (modèle Meshy, animé en code) ----------

  // L'animateur est au centre, en grand. La grande lanterne n'apparaît que
  // s'il ne se charge pas ; sinon ce sont les lanternes des tables qui
  // s'allument à la couleur de l'équipe qui joue.
  const HOST_H = () => tileSize * 1.75;
  const HOST_Z = () => -tileSize * 0.15;
  // Assis, il est plus grand (taille debout) et posé sur une petite estrade,
  // pour que son visage reste au-dessus des panneaux du jeu.
  const SEATED_H = () => tileSize * 2.15;
  const DAIS_H = () => tileSize * 0.22;
  const LANTERN_Y = () => lantern.baseY;
  const LANTERN_SCALE = () => 1;

  // Animations Meshy jouées pour chaque réaction du jeu. max = durée jouée
  // au plus (en ms) avant de revenir à l'attente, pour les clips longs.
  let talking = false;
  const NOD = new THREE.Euler(), NODQ = new THREE.Quaternion(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion();

  // Il est assis sur sa chaise : toutes les animations sont faites assis.
  // Quand une réaction a plusieurs clips, on en tire un au hasard.
  const HOST_CLIPS = {
    idle: 'Assis_attente',
    talk: { clip: 'Assis_parler', max: 3000 },
    hello: { clip: 'Assis_saluer', max: 2970 },
    // Bonne réponse : un geste « bravo » ; mauvaise : un geste « dommage ».
    happy: { clip: ['Assis_bravo_pouce', 'Assis_bravo_mains'], max: 2970 },
    sad: { clip: ['Assis_dommage_tete', 'Assis_dommage_bras', 'Assis_hausser_epaules'], max: 2970 },
    finale: { clip: 'Assis_victoire', max: 2970 },
    question: { clip: 'Assis_changer_parchemin', max: 2970 }
  };
  // Lecture d'une question : il tient le parchemin ouvert (on ne garde en
  // boucle que le passage où ses mains sont levées, voir buildRiggedHost).
  const READ_CLIP = 'Assis_lire_parchemin';
  // Gestes joués en boucle quand il parle sans parchemin (accueil, annonces…).
  const TALK_CLIPS = ['Assis_parler', 'Sitting_Answering_Questions'];

  function loadGltf(pack, file) {
    return new Promise((resolve, reject) => loader.load(PACKS[pack] + file, resolve, undefined, reject));
  }

  async function buildRiggedHost() {
    const gltf = await loadGltf('host', 'presentateur-anime.glb');
    const clips = {};
    gltf.animations.forEach((c) => { clips[c.name] = c; });
    if (!clips[HOST_CLIPS.idle]) throw new Error('animation assise absente');
    const model = gltf.scene;
    const H = SEATED_H();
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    const s = H / (size.y || 1);
    model.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.frustumCulled = false;   // la boîte de base ne suit pas les bras
    });
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    const group = new THREE.Group();
    group.add(model);
    group.position.set(0, DAIS_H(), HOST_Z());
    scene.add(group);
    // Lecture : le clip lève d'abord les mains ; on ne garde en boucle que la
    // partie où il tient le parchemin devant la poitrine.
    if (clips[READ_CLIP]) {
      const c = clips[READ_CLIP];
      clips[READ_CLIP] = THREE.AnimationUtils.subclip(c, READ_CLIP, 30, Math.round(c.duration * 30), 30);
    }
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    Object.keys(clips).forEach((name) => { actions[name] = mixer.clipAction(clips[name]); });
    const idle = actions[HOST_CLIPS.idle];
    idle.play();
    let head = null;
    model.traverse((c) => { if (c.isBone && /Head$/.test(c.name)) head = c; });
    host = { group, mixer, actions, current: idle, backAt: 0, last: performance.now(), head, face: 0, headRel: new THREE.Quaternion() };
    if (head) {
      // orientation de la tête dans la pose de base, par rapport au personnage
      group.updateMatrixWorld(true);
      const gq = new THREE.Quaternion(); group.getWorldQuaternion(gq);
      head.getWorldQuaternion(host.headRel);
      host.headRel.premultiply(gq.invert());
    }
    model.traverse((c) => {
      if (!c.isBone) return;
      if (/LeftHandMiddle1$/.test(c.name)) host.handL = c;
      if (/RightHandMiddle1$/.test(c.name)) host.handR = c;
    });
    host.scale = s;
    host.talkClip = TALK_CLIPS[0];
    host.scrollMode = false;
    model.traverse((c) => { if (c.isBone && /Hips$/.test(c.name)) host.hips = c; });
    if (host.handL && host.handR && host.hips) host.scroll = buildScroll(H);
    // la chaise se place d'après la pose assise (la tête est mesurée avant)
    mixer.update(0);
    group.updateMatrixWorld(true);
    host.chair = buildChair(model, group, H);
  }

  // ---------- Chaise ----------
  // Une chaise en bois sculpté aux finitions dorées, dessinée sous lui : l'assise
  // est placée sous ses hanches (mesurées dans la pose assise), H = sa taille debout.
  function buildChair(model, group, H) {
    let hips = null;
    model.traverse((c) => { if (c.isBone && /Hips$/.test(c.name)) hips = c; });
    const hp = new THREE.Vector3();
    if (hips) { hips.getWorldPosition(hp); group.worldToLocal(hp); } else hp.set(0, H * 0.22, 0);
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b3d1e, roughness: 0.55 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x4a2812, roughness: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd4a23a, metalness: 0.65, roughness: 0.3 });
    const cushion = new THREE.MeshStandardMaterial({ color: 0x1f6b45, roughness: 0.9 });
    const chair = new THREE.Group();
    const seatY = hp.y - H * 0.07;           // dessus du coussin
    const W = H * 0.4, D = H * 0.24, T = H * 0.03;
    const zFront = hp.z + H * 0.11, zBack = zFront - D, zMid = (zFront + zBack) / 2;
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; chair.add(m); return m;
    };
    // coussin vert et assise en bois
    box(W * 0.92, T * 0.9, D * 0.9, cushion, hp.x, seatY - T * 0.45, zMid);
    box(W, T, D, wood, hp.x, seatY - T * 1.4, zMid);
    box(W * 1.02, T * 0.25, D * 1.02, gold, hp.x, seatY - T * 0.95, zMid);
    // pieds tournés
    const legH = seatY - T * 1.9;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.013, H * 0.017, legH, 10), dark);
      leg.position.set(hp.x + sx * (W / 2 - H * 0.02), legH / 2, zMid + sz * (D / 2 - H * 0.02));
      leg.castShadow = true; chair.add(leg);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(H * 0.02, 10, 8), gold);
      foot.position.set(leg.position.x, H * 0.012, leg.position.z); chair.add(foot);
    });
    // dossier : deux montants, un panneau et un arc doré au sommet
    const backTop = hp.y + H * 0.3;
    const postH = backTop - (seatY - T * 1.9);
    [-1, 1].forEach((sx) => {
      const post = box(H * 0.03, postH, H * 0.03, dark, hp.x + sx * (W / 2 - H * 0.015), seatY - T * 1.9 + postH / 2, zBack);
      post.rotation.x = -0.08;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(H * 0.024, 12, 10), gold);
      knob.position.set(post.position.x, backTop + H * 0.02, zBack - H * 0.012); chair.add(knob);
    });
    const panel = box(W * 0.86, backTop - seatY - H * 0.04, H * 0.018, wood, hp.x, (backTop + seatY) / 2, zBack - H * 0.006);
    panel.rotation.x = -0.08;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(W * 0.4, H * 0.012, 8, 24, Math.PI), gold);
    arch.position.set(hp.x, backTop - W * 0.4 + H * 0.01, zBack - H * 0.015); arch.rotation.x = -0.08;
    chair.add(arch);
    // estrade ronde sous la chaise, avec un tapis vert bordé d'or
    const dh = group.position.y;
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.36, H * 0.39, dh, 24),
      new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.8 }));
    dais.position.set(hp.x, -dh / 2, zMid + H * 0.04); dais.receiveShadow = true; dais.castShadow = true;
    chair.add(dais);
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.31, H * 0.31, H * 0.004, 32), cushion);
    rug.position.set(hp.x, H * 0.002, zMid + H * 0.04); rug.receiveShadow = true; chair.add(rug);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(H * 0.31, H * 0.006, 6, 48), gold);
    rim.rotation.x = Math.PI / 2; rim.position.set(hp.x, H * 0.004, zMid + H * 0.04); chair.add(rim);
    const band = new THREE.Mesh(new THREE.TorusGeometry(H * 0.39, H * 0.008, 6, 48), gold);
    band.rotation.x = Math.PI / 2; band.position.set(hp.x, -dh + H * 0.01, zMid + H * 0.04); chair.add(band);
    group.add(chair);
    return chair;
  }

  function playHost(type) {
    const def = HOST_CLIPS[type];
    const names = def ? [].concat(def.clip).filter((n) => host.actions[n]) : [];
    const next = names.length ? host.actions[names[Math.floor(Math.random() * names.length)]] : null;
    if (!next) return;
    const now = performance.now();
    next.reset();
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.play();
    if (host.current !== next) next.crossFadeFrom(host.current, 0.3, false);
    host.current = next;
    host.backAt = now + Math.min(def.max, next.getClip().duration * 1000);
  }

  function fadeTo(action, dur) {
    action.reset();
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.enabled = true;
    action.setEffectiveWeight(1);
    action.play();
    action.crossFadeFrom(host.current, dur, false);
    host.current = action;
  }

  function updateRiggedHost(now) {
    const dt = Math.min((now - host.last) / 1000, 0.1);
    host.last = now;
    // Pose de repos : parchemin ouvert pendant une question, gestes de parole
    // quand il parle, sinon l'attente.
    if (now >= host.backAt) {
      let rest = host.actions[HOST_CLIPS.idle];
      if (host.scrollMode && host.actions[READ_CLIP]) rest = host.actions[READ_CLIP];
      else if (talking && host.actions[host.talkClip]) rest = host.actions[host.talkClip];
      if (host.current !== rest) fadeTo(rest, 0.4);
    }
    host.mixer.update(dt);
    if (host.scroll) updateScroll(now);
    if (host.head) {
      const t = now / 1000;
      // Quand il parle, il regarde la salle (l'attente lui fait tourner la tête)
      // avec un petit hochement. L'animation réécrit la tête à chaque image.
      host.face += ((talking ? 1 : 0) - host.face) * Math.min(1, dt * 4);
      if (host.face > 0.01) {
        NOD.set(-0.05 + Math.sin(t * 3.1) * 0.05, Math.sin(t * 1.7) * 0.06, 0);
        // orientation voulue dans le monde = celle de la pose de base par rapport au personnage
        host.group.getWorldQuaternion(QA);
        QA.multiply(host.headRel).multiply(NODQ.setFromEuler(NOD));
        host.head.parent.updateWorldMatrix(true, false);
        host.head.parent.getWorldQuaternion(QB);
        QA.premultiply(QB.invert());
        // avec le parchemin, il alterne entre le texte et la salle
        const w = host.scrollMode ? 0.35 + 0.35 * Math.sin(t * 0.9) : 0.9;
        host.head.quaternion.slerp(QA, host.face * w);
      }
    }
  }


  // ---------- Parchemin ----------
  // Dessiné ici (Meshy ne fait que le mouvement des bras). Assis, il tient le
  // rouleau du haut à deux mains devant la poitrine et le papier pend dessous,
  // tourné vers la salle. Quand il change de question, le papier s'enroule,
  // un nouveau motif apparaît, puis il se déroule.
  const SCROLL_SYMBOLS = ['☪', '؟', '★', '🏮', '۞'];
  let scrollCount = 0;
  const PW = 256, PH = 320;   // taille du dessin du papier

  function drawParchment(ctx, W, H, n) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#d9be86'); g.addColorStop(0.15, '#f3e2b8');
    g.addColorStop(0.85, '#f3e2b8'); g.addColorStop(1, '#d9be86');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // taches légères de vieux papier
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = `rgba(150,110,50,${0.04 + ((i * 37 + n * 11) % 7) / 120})`;
      ctx.beginPath();
      ctx.arc(((i * 97 + n * 53) % W), ((i * 61 + n * 29) % H), 10 + (i * 13) % 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#a0742f'; ctx.lineWidth = 6;
    ctx.strokeRect(18, 14, W - 36, H - 28);
    ctx.lineWidth = 2; ctx.strokeRect(28, 24, W - 56, H - 48);
    ctx.fillStyle = '#7a4f1c';
    ctx.font = `bold ${Math.round(Math.min(W, H) * 0.55)}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(SCROLL_SYMBOLS[n % SCROLL_SYMBOLS.length], W / 2, H / 2 + 6);
  }

  function buildScroll(Hh) {
    const canvas = document.createElement('canvas');
    canvas.width = PW; canvas.height = PH;
    const ctx = canvas.getContext('2d');
    drawParchment(ctx, PW, PH, 0);
    const tex = new THREE.CanvasTexture(canvas);
    const w = 0.17 * Hh, h = 0.2 * Hh;
    const paperGeo = new THREE.PlaneGeometry(w, h);
    paperGeo.translate(0, -h / 2, 0);   // accroché par le haut
    const paper = new THREE.Mesh(paperGeo,
      new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9 }));
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd4a23a, metalness: 0.6, roughness: 0.35 });
    const rollMat = new THREE.MeshStandardMaterial({ color: 0xe9d3a0, roughness: 0.9 });
    const roller = () => {
      const r = new THREE.Group();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * Hh, 0.008 * Hh, w * 1.22, 10), wood);
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * Hh, 0.014 * Hh, w, 14), rollMat);
      r.add(rod, roll);
      [1, -1].forEach((k) => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012 * Hh, 10, 8), gold);
        knob.position.y = k * w * 0.63;
        r.add(knob);
      });
      r.rotation.z = Math.PI / 2;      // couché, d'une main à l'autre
      r.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      return r;
    };
    const group = new THREE.Group();
    const top = roller(), bottom = roller();
    group.add(paper, top, bottom);
    group.visible = false;
    scene.add(group);
    return { group, paper, top, bottom, ctx, tex, h, Hh, swapped: true, show: 0, open: 1 };
  }

  const SC_L = new THREE.Vector3(), SC_R = new THREE.Vector3(), SC_H = new THREE.Vector3(),
    SC_Y = new THREE.Vector3(0, 1, 0), SC_Z = new THREE.Vector3(), SC_T = new THREE.Vector3(),
    SC_C = new THREE.Vector3(), SC_D = new THREE.Vector3();

  function updateScroll(now) {
    const sc = host.scroll;
    const act = host.current;
    const name = act.getClip().name;
    const changing = name === HOST_CLIPS.question.clip;
    const holding = host.scrollMode && (name === READ_CLIP || changing);
    host.handL.getWorldPosition(SC_L);
    host.handR.getWorldPosition(SC_R);
    host.hips.getWorldPosition(SC_H);
    // on ne le montre que mains levées devant la poitrine (pas posées sur les genoux)
    const handsY = (SC_L.y + SC_R.y) / 2;
    const up = handsY > SC_H.y + 0.12 * sc.Hh && SC_L.distanceTo(SC_R) < 0.3 * sc.Hh;
    sc.show += ((holding && up ? 1 : 0) - sc.show) * 0.2;
    sc.group.visible = sc.show > 0.05;
    if (!sc.group.visible) return;
    // Changement de question : enroulé à mi-clip (mains jointes), nouveau motif, déroulé.
    let open = 1;
    if (changing) {
      const p = Math.min(1, act.time / act.getClip().duration);
      open = Math.min(1, Math.abs(p - 0.42) * 3.2);
      if (!sc.swapped && open < 0.08) {
        scrollCount++;
        drawParchment(sc.ctx, PW, PH, scrollCount);
        sc.tex.needsUpdate = true;
        sc.swapped = true;
      }
    }
    sc.open += (open - sc.open) * 0.35;
    const f = Math.max(0.02, sc.open);
    sc.paper.scale.y = f;
    sc.tex.repeat.set(1, f); sc.tex.offset.set(0, 1 - f);
    sc.bottom.position.y = -sc.h * f;
    // tourné vers la salle comme le personnage, un peu devant ses mains
    host.group.getWorldQuaternion(sc.group.quaternion);
    host.group.getWorldDirection(SC_Z);
    sc.group.position.addVectors(SC_L, SC_R).multiplyScalar(0.5).addScaledVector(SC_Z, 0.035 * sc.Hh);
    // il ne doit jamais cacher le visage : vu de la caméra, le haut reste sous le menton
    if (host.head) {
      SC_T.copy(sc.group.position).addScaledVector(SC_Y, 0.015 * sc.Hh).project(camera);
      SC_C.set(0, 0.045, 0.2); host.head.localToWorld(SC_C);
      const chinY = SC_C.project(camera).y;
      if (SC_T.y > chinY) {
        SC_D.copy(sc.group.position).project(camera);
        SC_C.copy(sc.group.position); SC_C.y -= 1; SC_C.project(camera);
        const perUnit = SC_D.y - SC_C.y;
        if (perUnit > 1e-6) sc.group.position.y -= (SC_T.y - chinY) / perUnit;
      }
    }
    sc.group.scale.setScalar(Math.min(1, sc.show * 1.2));
  }

  async function buildHost() {
    try { await buildRiggedHost(); return; } catch (err) {
      console.warn('Scene3D: animateur animé non chargé, version simple utilisée', err);
    }
    const src = await loadModel('host', 'presentateur.glb');
    const model = src.clone(true);
    const H = HOST_H();
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    const s = H / (size.y || 1);
    const uniforms = { uBend: { value: 0 }, uSide: { value: 0 }, uTwist: { value: 0 }, uY0: { value: box.min.y }, uH: { value: size.y || 1 } };
    model.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.material = c.material.clone();
      // Le haut du corps se penche et tourne un peu ; les pieds restent au sol.
      c.material.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uniforms);
        sh.vertexShader = 'uniform float uBend, uSide, uTwist, uY0, uH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
          vec3 transformed = vec3(position);
          float hh = clamp((position.y - uY0) / uH, 0.0, 1.0);
          float k = hh * hh;
          float a = uTwist * k, ca = cos(a), sa = sin(a);
          transformed.xz = mat2(ca, -sa, sa, ca) * transformed.xz;
          transformed.z += uBend * k * uH;
          transformed.x += uSide * k * uH;`);
      };
    });
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    const group = new THREE.Group();
    group.add(model);
    group.position.set(0, 0, HOST_Z());
    scene.add(group);
    host = { group, uniforms, anim: null };
  }

  function updateHost(now) {
    if (!host) return;
    if (host.mixer) { updateRiggedHost(now); return; }
    const t = now / 1000, u = host.uniforms;
    let y = 0, rotY = Math.sin(t * 0.7) * 0.06, sc = 1;
    let bend = 0, side = Math.sin(t * 0.9) * 0.012, twist = Math.sin(t * 0.55) * 0.05;
    const breath = 1 + Math.sin(t * 2.2) * 0.008;

    const a = host.anim;
    if (a) {
      const p = Math.min((now - a.start) / a.duration, 1);
      const bell = Math.sin(p * Math.PI);
      if (a.type === 'talk') {
        bend += bell * 0.05;                     // petit signe de tête vers le public
      } else if (a.type === 'happy') {
        y += Math.abs(Math.sin(p * Math.PI * 2)) * tileSize * 0.12 * (1 - p * 0.5);
        twist += Math.sin(p * Math.PI * 4) * 0.12;
      } else if (a.type === 'sad') {
        bend += bell * 0.035;                    // « dommage… » : il se penche doucement
        side += Math.sin(p * Math.PI * 4) * 0.02 * (1 - p);
        sc -= bell * 0.02;
      } else if (a.type === 'finale') {
        y += Math.abs(Math.sin(p * Math.PI * 3)) * tileSize * 0.15;
        rotY += p * Math.PI * 2;
      }
      if (p >= 1) host.anim = null;
    }
    host.group.position.y = y;
    host.group.rotation.y = rotY;
    host.group.scale.set(sc, sc * breath, sc);
    u.uBend.value = bend; u.uSide.value = side; u.uTwist.value = twist;
  }

  // ---------- Lanternes de la salle (objectif commun) ----------

  const LIT_COLOR = new THREE.Color(0xffc94a);
  const OFF_COLOR = new THREE.Color(0x3a3448);
  const WHITE = new THREE.Color(0xffffff);

  function setHallLanterns(goal, lit) {
    goal = Math.min(goal, hallSlots.length);
    while (hallLanterns.length < goal) {
      const [x, z] = hallSlots[hallLanterns.length];
      const l = buildLantern(0xffc94a, tileSize * 0.5, false);
      l.group.position.set(x, 0, z);
      l.lit = false;
      l.pop = 0;
      hallLanterns.push(l);
    }
    hallLanterns.forEach((l, i) => {
      l.group.visible = i < goal;
      const on = i < lit;
      if (on && !l.lit) l.pop = performance.now();
      l.lit = on;
      l.glassMat.color.copy(on ? LIT_COLOR : OFF_COLOR);
      l.glassMat.emissive.copy(on ? LIT_COLOR : OFF_COLOR);
      l.glassMat.emissiveIntensity = on ? 1.1 : 0.05;
      l.flame.visible = on;
    });
    // La salle entière s'éclaire un peu plus à chaque lanterne allumée.
    if (hemi) hemi.intensity = 0.6 + 0.5 * (goal ? lit / goal : 0);
  }

  function updateHallLanterns(now) {
    hallLanterns.forEach((l) => {
      let sc = 1;
      if (l.pop) {
        const p = Math.min((now - l.pop) / 700, 1);
        sc = 1 + Math.sin(p * Math.PI) * 0.6;
        if (p >= 1) l.pop = 0;
      }
      l.group.scale.setScalar(sc);
      if (l.lit) l.glassMat.emissiveIntensity = 1 + Math.sin(now / 300 + l.group.position.x) * 0.15;
    });
  }

  // ---------- Tables des équipes (avec leur lanterne) ----------

  function buildPodium(x) {
    const group = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(tileSize * 0.42, tileSize * 0.48, tileSize * 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0xeee2c8, roughness: 0.8 })
    );
    base.position.y = tileSize * 0.09;
    base.receiveShadow = true;
    group.add(base);
    const topMat = new THREE.MeshStandardMaterial({ color: 0x888888, emissive: 0x000000, roughness: 0.4 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(tileSize * 0.36, tileSize * 0.36, tileSize * 0.04, 8), topMat);
    top.position.y = tileSize * 0.2;
    group.add(top);
    const light = new THREE.PointLight(0xffffff, 0, tileSize * 2.5, 2);
    light.position.y = tileSize * 0.6;
    group.add(light);
    // Lanterne posée sur la table : éteinte, elle s'allume à la couleur de
    // l'équipe quand c'est son tour.
    const lamp = buildLantern(0x3a3448, tileSize * 0.8, false);
    scene.remove(lamp.group);
    lamp.group.position.y = tileSize * 0.22;
    group.add(lamp.group);
    group.position.set(x, 0, tileSize * 0.2);
    group.visible = false;
    scene.add(group);
    return { group, topMat, light, lamp, color: new THREE.Color(0xffffff) };
  }

  function updatePodiums(now) {
    const pulse = 0.75 + Math.sin(now / 250) * 0.25;
    podiums.forEach((p, i) => {
      const on = activeTeam === i;
      p.topMat.emissive.copy(p.color).multiplyScalar(on ? pulse : 0.12);
      p.light.intensity = on ? 1.4 * pulse : 0;
      const g = p.lamp.glassMat;
      g.color.copy(on ? p.color : OFF_COLOR);
      g.emissive.copy(on ? p.color : OFF_COLOR);
      g.emissiveIntensity = on ? 0.9 + pulse * 0.5 : 0.05;
      p.lamp.flame.visible = on;
      if (on) p.lamp.flameMat.color.copy(p.color).lerp(WHITE, 0.6);
      p.lamp.group.position.y = tileSize * (0.22 + (on ? 0.03 + Math.sin(now / 400) * 0.03 : 0));
    });
  }

  // ---------- Décor ----------

  async function buildHall() {
    const [floor, column] = await Promise.all([
      loadModel('arena', 'floor.glb'),
      loadModel('arena', 'column.glb')
    ]);

    const floorSize = boxSize(floor);
    tileSize = Math.max(floorSize.x, floorSize.z) || 2;

    // Tapis : tuiles rouge profond, avec une rangée sur deux légèrement plus claire
    const grid = 5;
    const half = (grid - 1) / 2;
    for (let x = 0; x < grid; x++) {
      for (let z = 0; z < grid; z++) {
        const tile = cloneTinted(floor, z % 2 ? 0x8e2b35 : 0x9f3540);
        tile.position.set((x - half) * tileSize, 0, (z - half) * tileSize);
        scene.add(tile);
      }
    }

    const edge = (half + 0.5) * tileSize;
    const stone = 0xfff8ec;
    const colH = tileSize * 1.7;

    // Arcades : colonnes au fond et sur les côtés, reliées par des arcs
    const archMat = new THREE.MeshStandardMaterial({ color: stone, roughness: 0.8 });
    function addArcade(points, rotY) {
      points.forEach(([x, z]) => {
        const col = cloneScaledToHeight(column, stone, colH);
        col.scale.x *= 0.7;
        col.scale.z *= 0.7;
        col.position.set(x, 0, z);
        scene.add(col);
      });
      for (let i = 0; i < points.length - 1; i++) {
        const [x1, z1] = points[i];
        const [x2, z2] = points[i + 1];
        const span = Math.hypot(x2 - x1, z2 - z1);
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(span / 2, tileSize * 0.09, 8, 24, Math.PI),
          archMat
        );
        arch.position.set((x1 + x2) / 2, colH, (z1 + z2) / 2);
        arch.rotation.y = rotY;
        arch.castShadow = true;
        scene.add(arch);
      }
    }
    const backPts = [];
    for (let i = 0; i <= 4; i++) backPts.push([-edge + (i * 2 * edge) / 4, -edge]);
    addArcade(backPts, 0);

    // Emplacements des lanternes de la salle (objectif commun) : le long du
    // fond, puis sur les côtés en avançant vers la caméra.
    hallSlots = [];
    for (let i = 0; i < 4; i++) hallSlots.push([-edge + ((i + 0.5) * 2 * edge) / 4, -edge + tileSize * 0.35]);
    for (let k = 0; k < 6; k++) {
      const z = -edge + tileSize * (0.9 + k * 0.75);
      hallSlots.push([-edge + tileSize * 0.35, z], [edge - tileSize * 0.35, z]);
    }

    // Ciel étoilé + croissant de lune derrière les arcades
    const starGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 220; i++) {
      pts.push((Math.random() - 0.5) * tileSize * 16, tileSize * (1.8 + Math.random() * 4), -edge - tileSize * (2 + Math.random() * 3));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff4d0, size: tileSize * 0.05 })));

    // Croissant de lune : un disque clair en partie caché par un disque couleur du ciel
    const moonR = tileSize * 0.5;
    const moonZ = -edge - tileSize * 3;
    const moon = new THREE.Mesh(new THREE.CircleGeometry(moonR, 40), new THREE.MeshBasicMaterial({ color: 0xfff1b0, fog: false }));
    moon.position.set(-tileSize * 2.6, tileSize * 3.3, moonZ);
    scene.add(moon);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(moonR * 0.85, 40), new THREE.MeshBasicMaterial({ color: 0x170d2c, fog: false }));
    shade.position.set(moon.position.x + moonR * 0.4, moon.position.y + moonR * 0.15, moonZ + 0.01);
    scene.add(shade);

    podiums = [buildPodium(-tileSize * 1.6), buildPodium(tileSize * 1.6)];
  }

  function tick() {
    const now = performance.now();
    lastTick = now;
    updateLantern(now);
    updateHost(now);
    updatePodiums(now);
    updateHallLanterns(now);
    renderer.render(scene, camera);
  }

  function onResize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  return {
    isAvailable: () => !!loader,

    async init(el) {
      if (!loader) return false;
      container = el;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, container.clientWidth / (container.clientHeight || 1), 0.1, 1000);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = true;
      container.appendChild(renderer.domElement);

      hemi = new THREE.HemisphereLight(0xfff0d8, 0x2a1830, 0.6);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xffe2b0, 0.7);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      scene.add(sun);

      window.addEventListener('resize', onResize);

      try {
        await buildHall();
        camera.position.set(0, tileSize * 1.7, tileSize * 4.4);
        camera.lookAt(0, tileSize * 0.65, 0);
        scene.fog = new THREE.Fog(0x1a1030, tileSize * 6, tileSize * 14);

        sun.position.set(tileSize * 2, tileSize * 4.5, tileSize * 2.5);
        const ext = tileSize * 3;
        Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext });
        sun.shadow.camera.updateProjectionMatrix();

        lantern = buildLantern(0x4fc3f7);
        try { await buildHost(); } catch (err) { console.warn('Scene3D: animateur non chargé, la lanterne reste seule', err); }
      } catch (err) {
        console.error('Scene3D: échec du chargement des modèles', err);
        return false;
      }

      ready = true;
      renderer.setAnimationLoop(tick);
      return true;
    },

    isReady: () => ready,

    // Mode équipe : teams = [{ color }, { color }] ou null pour masquer les podiums.
    setTeams(teams) {
      if (!ready) return;
      podiums.forEach((p, i) => {
        p.group.visible = !!teams;
        if (teams) p.color.set(teams[i].color);
      });
      activeTeam = null;
    },

    setActiveTeam(i) { activeTeam = i; },
    setTalking(on) {
      if (on && !talking && host && host.mixer) host.talkClip = TALK_CLIPS[Math.floor(Math.random() * TALK_CLIPS.length)];
      talking = !!on;
    },
    setHallLanterns(goal, lit) { if (ready) setHallLanterns(goal, lit); },
    setColor(color) { if (ready) setLanternColor(color); },

    // 'talk' (nouvelle question), 'hello' (début du match), 'happy' (bonne réponse),
    // 'sad' (mauvaise), 'finale' (fin de partie)
    react(type) {
      if (!ready) return;
      // 'question' : nouvelle question (il change de parchemin) ; 'clue' : nouvel indice.
      const lanternType = (type === 'hello' || type === 'question' || type === 'clue') ? 'talk' : type;
      const durations = { talk: 400, happy: 900, sad: 600, finale: 1800 };
      startAnim(lanternType, durations[lanternType] || 500);
      if (host && host.mixer) {
        if (type === 'clue') return;            // il continue de lire son parchemin
        if (type === 'question') { host.scrollMode = true; if (host.scroll) host.scroll.swapped = false; }
        else if (type !== 'sad') host.scrollMode = false;
        playHost(type);
        return;
      }
      if (type === 'question' || type === 'clue') type = 'talk';
      if (host) host.anim = { type, start: performance.now(), duration: { talk: 700, happy: 1100, sad: 900, finale: 2200 }[type] || 600 };
    },

    show() { if (container) container.style.display = 'block'; onResize(); },
    hide() { if (container) container.style.display = 'none'; }
  };
})();
