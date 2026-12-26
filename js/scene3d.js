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
// De chaque côté, un participant (fille ou garçon, assets/participants/)
// derrière son pupitre et son buzzer : voir « Participants et buzzers ».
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
    host: 'assets/presentateur/',
    part: 'assets/participants/'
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
  let teamColors = [];   // couleur de chaque équipe (THREE.Color)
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
  // Il est debout sur une petite estrade ; avec ?pose=assis dans l'adresse,
  // il est assis dans son fauteuil (plus grand, pour que son visage reste
  // au-dessus des panneaux du jeu).
  const SEATED = new URLSearchParams(location.search).get('pose') === 'assis';
  const SEATED_H = () => tileSize * (SEATED ? 2.15 : 1.75);
  const DAIS_H = () => tileSize * 0.22;
  const LANTERN_Y = () => lantern.baseY;
  const LANTERN_SCALE = () => 1;

  // Animations Meshy jouées pour chaque réaction du jeu. max = durée jouée
  // au plus (en ms) avant de revenir à l'attente, pour les clips longs.
  let talking = false;
  const NOD = new THREE.Euler(), NODQ = new THREE.Quaternion(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion();

  // Quand une réaction a plusieurs clips, on en tire un au hasard.
  // Debout : animations Meshy de la bibliothèque (sans parchemin).
  const STANDING_CLIPS = {
    idle: 'Idle',
    talk: { clip: 'Talk_with_Hands_Open', max: 3000 },
    hello: { clip: 'Wave_One_Hand', max: 3500 },
    // 'happy' et 'finale' : il applaudit, voir CLAP (les « Cheer » de Meshy le font se tenir la tête).
    sad: { clip: 'Shrug', max: 2000 }
  };
  // Assis : toutes les animations sont faites assis.
  const SEATED_CLIPS = {
    idle: 'Assis_attente',
    talk: { clip: 'Assis_parler', max: 3000 },
    hello: { clip: 'Assis_saluer', max: 2970 },
    // Bonne réponse : un geste « bravo » ; mauvaise : un geste « dommage ».
    happy: { clip: ['Assis_bravo_pouce', 'Assis_bravo_mains'], max: 2970 },
    sad: { clip: ['Assis_dommage_tete', 'Assis_dommage_bras', 'Assis_hausser_epaules'], max: 2970 },
    finale: { clip: 'Assis_victoire', max: 2970 }
  };
  const HOST_CLIPS = SEATED ? SEATED_CLIPS : STANDING_CLIPS;
  // Gestes joués en boucle quand il parle (questions, accueil, annonces…).
  const TALK_CLIPS = SEATED ? ['Assis_parler', 'Sitting_Answering_Questions']
    : ['Talk_with_Hands_Open', 'Talk_Passionately', 'Talk_with_Left_Hand_Raised', 'Talk_with_Right_Hand_Open'];

  // Attente debout. Celle de Meshy (« Idle ») regarde de tous les côtés ; figée, il
  // ressemble à une statue. On prend donc le vrai mouvement d'un clip de parole pour
  // les jambes, le bassin et le dos, joué au ralenti, et on garde les bras relâchés
  // de « Idle » avec juste un peu (ARMS) du geste d'origine.
  const WAIT = { from: 'Talk_with_Hands_Open', arms: 'Idle', ARMS: 0.2, speed: 0.45 };
  function buildWaitClip(clips) {
    const move = clips[WAIT.from], pose = clips[WAIT.arms];
    if (!move || !pose) return null;
    const tracks = move.tracks.map((tr) => {
      const track = tr.clone();
      if (!/(Shoulder|Arm|Hand)[^.]*\.quaternion$/.test(tr.name)) return track;
      const rest = pose.tracks.find((p) => p.name === tr.name);
      if (!rest) return track;
      const q0 = new THREE.Quaternion().fromArray(rest.values, 0), q = new THREE.Quaternion();
      for (let i = 0; i < track.values.length; i += 4) {
        q.fromArray(track.values, i);
        q0.clone().slerp(q, WAIT.ARMS).toArray(track.values, i);
      }
      return track;
    });
    return new THREE.AnimationClip('Attente', move.duration, tracks);
  }

  // Clignement : le modèle n'a pas de paupières, on les dessine sur la texture, dans
  // le shader. Yeux repérés dans la pose de base du modèle (unités du fichier).
  const EYES = { x: 0.091, y: 1.5676, rx: 0.051, ry: 0.041 };
  const lid = { value: 0 };   // 0 = yeux ouverts, 1 = fermés
  let blinkAt = 0;
  function addEyelids(mat) {
    const skin = { value: new THREE.Color(...Sage.SKIN) };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uLid = lid;
      sh.uniforms.uSkin = skin;
      sh.vertexShader = 'varying vec3 vBase;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBase = position;');
      sh.fragmentShader = 'varying vec3 vBase; uniform float uLid; uniform vec3 uSkin;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 e = (vec2(abs(vBase.x), vBase.y) - vec2(${EYES.x}, ${EYES.y})) / vec2(${EYES.rx}, ${EYES.ry});
        ${Sage.HAIR_GLSL}
        ${Sage.SKIN_GLSL}
        if (uLid > 0.0 && vBase.z > 0.0) {
          float edge = 1.0 - 1.75 * uLid + 0.25 * e.x * e.x;      // bord de la paupière, un peu courbe
          if (dot(e, e) < 1.0 && e.y > edge) diffuseColor.rgb = e.y < edge + 0.13 ? uSkin * 0.12 : uSkin;
        }`);
    };
  }
  function updateBlink(now) {
    if (now > blinkAt + 220) blinkAt = now + (Math.random() < 0.15 ? 120 : 1800 + Math.random() * 3200);
    const p = (now - blinkAt) / 220;                 // fermeture rapide, ouverture plus douce
    lid.value = p <= 0 || p >= 1 ? 0 : p < 0.35 ? p / 0.35 : p < 0.5 ? 1 : (1 - p) / 0.5;
  }

  // Les animations Meshy le font descendre un peu : ses pieds rentraient dans l'estrade.
  // On suit quelques points de ses semelles et on le remonte pour que le plus bas
  // touche juste le tapis (jamais l'inverse : quand il saute, il saute).
  const RUG_TOP = 0.004;   // dessus du tapis, en unités de H (voir buildChair)
  const SOLE = new THREE.Vector3();
  function findSoles(model) {
    let skin = null;
    model.traverse((c) => { if (c.isSkinnedMesh) skin = c; });
    if (!skin) return null;
    const pos = skin.geometry.attributes.position;
    skin.geometry.computeBoundingBox();
    const { min, max } = skin.geometry.boundingBox;
    const limit = min.y + (max.y - min.y) * 0.007;
    const best = {};   // pour chaque pied, le point extrême dans 8 directions
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > limit) continue;
      const x = pos.getX(i), z = pos.getZ(i);
      for (let d = 0; d < 8; d++) {
        const key = (x > 0 ? 'g' : 'd') + d;
        const v = x * Math.cos(d * Math.PI / 4) + z * Math.sin(d * Math.PI / 4);
        if (!best[key] || v > best[key].v) best[key] = { v, i };
      }
    }
    return { model, skin, baseY: model.position.y, points: [...new Set(Object.values(best).map((b) => b.i))] };
  }
  function plantFeet() {
    const { model, skin, baseY, points } = host.soles;
    model.position.y = baseY;
    host.group.updateMatrixWorld(true);
    let low = Infinity;
    for (const i of points) {
      SOLE.fromBufferAttribute(skin.geometry.attributes.position, i);
      skin.boneTransform(i, SOLE);
      low = Math.min(low, SOLE.applyMatrix4(skin.matrixWorld).y);
    }
    model.position.y = baseY + Math.max(0, host.group.position.y + RUG_TOP * host.H - low);
  }

  function loadGltf(pack, file) {
    return new Promise((resolve, reject) => loader.load(PACKS[pack] + file, resolve, undefined, reject));
  }

  async function buildRiggedHost() {
    const gltf = await loadGltf('host', SEATED ? 'presentateur-anime.glb' : 'presentateur-debout.glb');
    const clips = {};
    gltf.animations.forEach((c) => { clips[c.name] = c; });
    const wait = SEATED ? null : buildWaitClip(clips);
    if (wait) { clips[wait.name] = wait; HOST_CLIPS.idle = wait.name; }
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
      if (!SEATED) addEyelids(c.material);
    });
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    const group = new THREE.Group();
    group.add(model);
    group.position.set(0, DAIS_H(), HOST_Z());
    scene.add(group);
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    Object.keys(clips).forEach((name) => { actions[name] = mixer.clipAction(clips[name]); });
    const idle = actions[HOST_CLIPS.idle];
    idle.play();
    let head = null, chest = null;
    model.traverse((c) => {
      if (c.isBone && /Head$/.test(c.name)) head = c;
      if (c.isBone && /Spine1$/.test(c.name)) chest = c;
    });
    if (!SEATED && head) model.traverse((c) => { if (c.isSkinnedMesh) Sage.dress(c, head); });
    // Pose de repos (bras tendus, poignets droits) des poignets et des pouces,
    // lue dans le squelette : les animations générées les tordent trop.
    const wrists = [];
    model.traverse((c) => {
      if (!c.isSkinnedMesh || wrists.length) return;
      const sk = c.skeleton, world = {};
      sk.bones.forEach((b, i) => { world[b.name] = new THREE.Matrix4().copy(sk.boneInverses[i]).invert(); });
      sk.bones.forEach((b) => {
        const m = /(Left|Right)Hand$/.test(b.name) ? 28 : /(Left|Right)HandThumb1$/.test(b.name) ? 20 : 0;
        if (!m || !b.parent || !world[b.parent.name]) return;
        const q = new THREE.Quaternion();
        new THREE.Matrix4().copy(world[b.parent.name]).invert().multiply(world[b.name])
          .decompose(new THREE.Vector3(), q, new THREE.Vector3());
        wrists.push({ bone: b, rest: q, max: m * Math.PI / 180 });
      });
    });
    host = { group, mixer, actions, current: idle, backAt: 0, last: performance.now(), head, chest, chestQ: chest && chest.quaternion.clone(), face: 0, headRel: new THREE.Quaternion(), wrists };
    if (head) {
      // orientation de la tête dans la pose de base, par rapport au personnage
      group.updateMatrixWorld(true);
      const gq = new THREE.Quaternion(); group.getWorldQuaternion(gq);
      head.getWorldQuaternion(host.headRel);
      host.headRel.premultiply(gq.invert());
    }
    // Bras gauche / droit, pour poser les mains sur les genoux quand il attend.
    host.arms = [];
    host.H = H;
    host.soles = SEATED ? null : findSoles(model);
    host.lapW = SEATED ? 1 : 0;
    [['Left', 1], ['Right', -1]].forEach(([side, sx]) => {
      const arm = {};
      model.traverse((c) => {
        if (!c.isBone) return;
        if (c.name.endsWith(side + 'Arm')) arm.upper = c;
        if (c.name.endsWith(side + 'ForeArm')) arm.fore = c;
        if (c.name.endsWith(side + 'HandMiddle1')) arm.tip = c;
        if (c.name.endsWith(side + 'Hand')) arm.hand = c;
        if (c.name.endsWith(side + 'HandIndex1')) arm.index = c;
        if (c.name.endsWith(side + 'HandPinky1')) arm.pinky = c;
      });
      if (arm.upper && arm.fore && arm.tip && arm.hand && arm.index && arm.pinky) {
        arm.sx = sx;
        // doigts dans la pose de base (tendus), pour ouvrir les mains quand il applaudit
        arm.fingers = [];
        arm.hand.traverse((b) => { if (b.isBone && b !== arm.hand) arm.fingers.push({ bone: b, rest: b.quaternion.clone() }); });
        host.arms.push(arm);
      }
    });
    host.scale = s;
    host.talkClip = TALK_CLIPS[0];
    // la chaise se place d'après la pose assise (la tête est mesurée avant)
    mixer.update(0);
    group.updateMatrixWorld(true);
    host.chair = buildChair(model, group, H, SEATED);
  }

  // ---------- Chaise ----------
  // Un fauteuil en bois sculpté aux finitions dorées, construit autour de lui.
  // Les cotes viennent de son corps mesuré dans toutes ses animations (en
  // unités de H, sa taille, depuis le centre de ses pieds) : l'assise est
  // juste sous lui, le dossier derrière son dos et sa tête, et les accoudoirs
  // en dehors de ses gestes, pour que rien ne le traverse.
  function buildChair(model, group, H, withChair) {
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b3d1e, roughness: 0.55 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x4a2812, roughness: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd4a23a, metalness: 0.65, roughness: 0.3 });
    const velvet = new THREE.MeshStandardMaterial({ color: 0x8a1f2c, roughness: 0.85 });
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x1f6b45, roughness: 0.9 });
    const chair = new THREE.Group();
    const seat = new THREE.Group();   // le fauteuil ; l'estrade va directement dans chair
    const add = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x * H, y * H, z * H); m.castShadow = true; m.receiveShadow = true;
      seat.add(m); return m;
    };
    const box = (w, h, d, mat, x, y, z) => add(new THREE.BoxGeometry(w * H, h * H, d * H), mat, x, y, z);
    const ball = (r, mat, x, y, z) => add(new THREE.SphereGeometry(r * H, 12, 10), mat, x, y, z);

    // assise : coussin de velours (dessus à 0,125 H, sous lui) sur un cadre en bois ;
    // le bord avant reste derrière sa robe, qui retombe par-dessus
    const zF = -0.08, zB = -0.30, zM = (zF + zB) / 2, D = zF - zB, HX = 0.25;
    box(HX * 2 - 0.02, 0.028, D - 0.02, velvet, 0, 0.111, zM);
    box(HX * 2, 0.032, D, wood, 0, 0.081, zM);
    box(HX * 2 + 0.008, 0.008, D + 0.008, gold, 0, 0.097, zM);
    // pieds, en dehors de sa robe
    [[-1, -0.10], [1, -0.10], [-1, -0.27], [1, -0.27]].forEach(([sx, z]) => {
      add(new THREE.CylinderGeometry(0.014 * H, 0.018 * H, 0.066 * H, 10), dark, sx * 0.235, 0.033, z);
      ball(0.02, gold, sx * 0.235, 0.012, z);
    });

    // dossier incliné, derrière son dos et sa tête : z = -0,285 à y = 0,07, recule de 1/6 en montant
    const lean = Math.atan(1 / 6);
    const zAt = (y) => -0.285 - (y - 0.07) / 6;
    const slanted = (w, h, d, mat, x, y0, y1, dz) => {
      const ym = (y0 + y1) / 2;
      const m = box(w, (y1 - y0) / Math.cos(lean), d, mat, x, ym, zAt(ym) + (dz || 0));
      m.rotation.x = -lean; return m;
    };
    [-1, 1].forEach((sx) => {
      slanted(0.034, 0.034, 0.034, dark, sx * 0.272, 0.066, 0.95);
      ball(0.028, gold, sx * 0.272, 0.97, zAt(0.97));
    });
    slanted(0.50, 1, 0.022, wood, 0, 0.10, 0.92, -0.008);          // panneau de bois
    slanted(0.42, 1, 0.012, velvet, 0, 0.16, 0.86, 0.006);         // garniture de velours
    // cadre doré autour du velours
    [[0.16], [0.86]].forEach(([y]) => {
      const bar = box(0.44, 0.012, 0.014, gold, 0, y, zAt(y) + 0.012); bar.rotation.x = -lean;
    });
    [-1, 1].forEach((sx) => slanted(0.012, 1, 0.014, gold, sx * 0.214, 0.16, 0.86, 0.012));
    // fronton : arc doré et croissant au sommet
    const arch = add(new THREE.TorusGeometry(0.25 * H, 0.014 * H, 8, 28, Math.PI), gold, 0, 0.92 - 0.25 + 0.02, zAt(0.92) - 0.004);
    arch.rotation.x = -lean;
    const crest = add(new THREE.TorusGeometry(0.035 * H, 0.009 * H, 8, 20, Math.PI * 1.4), gold, 0, 0.97, zAt(0.97));
    crest.rotation.set(-lean, 0, -Math.PI * 0.2);

    // accoudoirs, à hauteur des avant-bras mais en dehors de ses mains, portés
    // devant par deux colonnes qui descendent jusqu'au sol, reliées à l'assise
    [-1, 1].forEach((sx) => {
      const x = sx * 0.272;
      box(0.036, 0.03, 0.40, wood, x, 0.30, -0.10);
      box(0.042, 0.008, 0.40, gold, x, 0.318, -0.10);
      add(new THREE.CylinderGeometry(0.014 * H, 0.018 * H, 0.29 * H, 10), dark, x, 0.145, 0.085);
      ball(0.02, gold, x, 0.012, 0.085);
      ball(0.026, gold, x, 0.30, 0.10);
      box(0.026, 0.026, 0.17, dark, x, 0.081, 0.0);
    });

    // estrade ronde sous le fauteuil, avec un tapis vert bordé d'or
    const dh = group.position.y;
    const cz = withChair ? -0.06 : 0;
    if (withChair) chair.add(seat);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.38, H * 0.41, dh, 28),
      new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.8 }));
    dais.position.set(0, -dh / 2, cz * H); dais.receiveShadow = true; dais.castShadow = true;
    chair.add(dais);
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.33, H * 0.33, H * 0.004, 32), rugMat);
    rug.position.set(0, H * 0.002, cz * H); rug.receiveShadow = true; chair.add(rug);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(H * 0.33, H * 0.006, 6, 48), gold);
    rim.rotation.x = Math.PI / 2; rim.position.set(0, H * 0.004, cz * H); chair.add(rim);
    const band = new THREE.Mesh(new THREE.TorusGeometry(H * 0.41, H * 0.008, 6, 48), gold);
    band.rotation.x = Math.PI / 2; band.position.set(0, -dh + H * 0.01, cz * H); chair.add(band);
    group.add(chair);
    return chair;
  }

  // Bonne réponse et fin de match, debout : il applaudit calmement en acquiesçant, par-dessus l'attente.
  // Mains devant la poitrine, sous la pointe de la barbe (unités de H, depuis ses pieds).
  const CLAP = { happy: 2600, finale: 5400, beat: 400, y: 0.45, z: 0.2, near: 0.018, far: 0.085 };
  function clapHands(now) {
    const t = now - host.clapAt;
    if (!host.clapAt || t > host.clapMs) { host.clapAt = 0; return; }
    const ease = (p) => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
    const w = ease(t / 350) * ease((host.clapMs - t) / 450);
    const open = Math.abs(Math.cos(t / CLAP.beat * Math.PI));   // 0 = les mains se touchent
    const x = CLAP.near + (CLAP.far - CLAP.near) * open;
    placeHands(w, (sx) => {
      IK_T.set(sx * x, CLAP.y, CLAP.z);
      F1.set(-sx * 0.15, 0.75, 0.65);   // doigts vers le haut et l'avant
      A1.set(0, -1, 0);                 // pouces vers le haut : paumes face à face
    });
    // mains ouvertes : sans ça, les doigts restent repliés en poing
    for (const arm of host.arms) for (const f of arm.fingers) f.bone.quaternion.slerp(f.rest, w * 0.9);
  }

  function playHost(type) {
    if (CLAP[type] && !SEATED) {
      const idle = host.actions[HOST_CLIPS.idle];
      if (host.current !== idle) fadeTo(idle, 0.3);
      host.clapAt = performance.now();
      host.clapMs = CLAP[type];
      host.backAt = host.clapAt + host.clapMs;
      return;
    }
    host.clapAt = 0;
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

  // Mains posées sur les cuisses : petit IK (CCD) sur le bras et l'avant-bras,
  // mélangé à l'animation avec le poids w. Cibles en unités de H, depuis ses pieds.
  const LAP_CLIPS = ['Assis_attente', 'Assis_dommage_tete'];
  // Poignet posé au début de la cuisse (ses bras sont courts), main à plat
  // jusqu'à mi-cuisse en suivant la pente (fy), un peu tournée pour montrer le pouce (ay).
  const LAP_T = { x: 0.085, y: 0.342, z: 0.04, fy: -0.74, ay: 0.25 };
  const IK_P = new THREE.Vector3(), IK_E = new THREE.Vector3(), IK_T = new THREE.Vector3();
  const IK_A = new THREE.Vector3(), IK_B = new THREE.Vector3();
  const IK_Q = new THREE.Quaternion(), IK_W = new THREE.Quaternion(), IK_PQ = new THREE.Quaternion();
  function handsOnLap(w) {
    placeHands(w, (sx) => {
      const t = Math.sin(performance.now() / 1700 + sx) * 0.004;   // il respire
      IK_T.set(sx * LAP_T.x, LAP_T.y + t, LAP_T.z);
      F1.set(0, LAP_T.fy, 1);
      A1.set(sx, LAP_T.ay, 0);
    });
  }
  // aim(sx) remplit, pour le bras gauche (1) ou droit (-1) : IK_T = place du poignet
  // (unités de H), F1 = direction des doigts, A1 = de l'index vers l'auriculaire.
  function placeHands(w, aim) {
    for (const arm of host.arms) {
      aim(arm.sx);
      host.group.localToWorld(IK_T.multiplyScalar(host.H));
      const chain = [arm.fore, arm.upper];
      const anim = chain.map((b) => b.quaternion.clone());
      for (let it = 0; it < 8; it++) {
        for (const b of chain) {
          b.updateMatrixWorld(true);
          b.getWorldPosition(IK_P);
          arm.hand.getWorldPosition(IK_E);
          IK_A.subVectors(IK_E, IK_P).normalize();
          IK_B.subVectors(IK_T, IK_P).normalize();
          IK_Q.setFromUnitVectors(IK_A, IK_B);
          b.getWorldQuaternion(IK_W);
          b.parent.getWorldQuaternion(IK_PQ);
          b.quaternion.copy(IK_PQ.invert().multiply(IK_Q).multiply(IK_W));
        }
      }
      chain.forEach((b, i) => b.quaternion.copy(anim[i].slerp(b.quaternion, w)));
      // orientation de la main
      arm.hand.updateMatrixWorld(true);
      [arm.tip, arm.index, arm.pinky].forEach((b) => b.updateMatrixWorld(true));
      arm.hand.getWorldPosition(IK_P);
      arm.tip.getWorldPosition(IK_E);
      const f0 = IK_A.subVectors(IK_E, IK_P).normalize();
      arm.index.getWorldPosition(IK_E);
      arm.pinky.getWorldPosition(IK_T);
      const a0 = IK_B.subVectors(IK_T, IK_E);
      frame(M0, f0, a0);
      host.group.getWorldQuaternion(IK_Q);
      F1.normalize().applyQuaternion(IK_Q);
      A1.applyQuaternion(IK_Q);
      frame(M1, F1, A1);
      IK_Q.setFromRotationMatrix(M1.multiply(M0.transpose()));
      arm.hand.getWorldQuaternion(IK_W);
      arm.hand.parent.getWorldQuaternion(IK_PQ);
      const flat = IK_PQ.invert().multiply(IK_Q).multiply(IK_W);
      arm.hand.quaternion.slerp(flat, w);
    }
  }
  const M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4();
  const F1 = new THREE.Vector3(), A1 = new THREE.Vector3(), FR_U = new THREE.Vector3(), FR_N = new THREE.Vector3();
  // repère orthonormé (f, a sans sa part le long de f, f × a) dans les colonnes de m
  function frame(m, f, a) {
    FR_U.copy(a).addScaledVector(f, -a.dot(f)).normalize();
    FR_N.crossVectors(f, FR_U);
    m.makeBasis(f, FR_U, FR_N);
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
    updateBlink(now);
    // Rythme de l'attente un peu irrégulier, pour ne pas se balancer comme un métronome.
    if (!SEATED) host.actions[HOST_CLIPS.idle].timeScale = WAIT.speed * (1 + 0.4 * Math.sin(now / 2900) * Math.sin(now / 4700));
    // Pose de repos : gestes de parole quand il parle, sinon l'attente.
    if (now >= host.backAt) {
      let rest = host.actions[HOST_CLIPS.idle];
      if (talking && host.actions[host.talkClip]) rest = host.actions[host.talkClip];
      if (host.current !== rest) fadeTo(rest, 0.4);
    }
    // Respiration : un léger mouvement du buste ajouté à l'animation. On remet d'abord
    // la pose d'origine, car le mixeur ne réécrit pas un os qui n'a pas bougé.
    if (host.chest) host.chest.quaternion.copy(host.chestQ);
    host.mixer.update(dt);
    if (host.chest) {
      host.chestQ.copy(host.chest.quaternion);
      host.chest.quaternion.multiply(NODQ.setFromEuler(NOD.set(Math.sin(now / 650) * 0.018, 0, 0)));
    }
    if (host.soles) plantFeet();
    // Poignets et pouces : pas plus de 28° / 20° loin de la pose droite,
    // sinon les mains paraissent tordues quand il les montre.
    for (const w of host.wrists) {
      const a = w.bone.quaternion.angleTo(w.rest);
      if (a > w.max) w.bone.quaternion.copy(QB.copy(w.rest).slerp(w.bone.quaternion, w.max / a));
    }
    // Quand il attend (ou secoue la tête), ses mains sont posées à plat sur
    // ses genoux, devant sa robe, au lieu d'être cachées dessous.
    const lap = LAP_CLIPS.includes(host.current.getClip().name) ? 1 : 0;
    host.lapW += (lap - host.lapW) * Math.min(1, dt * 5);
    if (host.lapW > 0.01) handsOnLap(host.lapW);
    clapHands(now);
    if (host.head) {
      const t = now / 1000;
      // Il regarde toujours la salle, avec un petit hochement quand il parle ;
      // seules les réactions (dommage) bougent librement sa tête.
      const facing = talking || host.clapAt || (!SEATED && now >= host.backAt);
      host.face += ((facing ? 1 : 0) - host.face) * Math.min(1, dt * 4);
      if (host.face > 0.01) {
        // En attente, la tête vit doucement (2-3° au plus) et acquiesce de temps en temps.
        const nodP = (t % 7.3) / 0.9;
        const nod = nodP < 1 ? Math.sin(nodP * Math.PI) * 0.1 : 0;
        if (host.clapAt) NOD.set(0.06 + Math.sin((now - host.clapAt) / 1000 * Math.PI * 2) * 0.09, 0, 0.03);   // « oui, bravo »
        else if (talking) NOD.set(-0.05 + Math.sin(t * 3.1) * 0.05, 0, Math.sin(t * 1.3) * 0.03);
        else NOD.set(nod + Math.sin(t * 0.83) * 0.025, Math.sin(t * 0.47) * 0.04, Math.sin(t * 0.61 + 1) * 0.04);
        // orientation voulue dans le monde = celle de la pose de base par rapport au personnage
        host.group.getWorldQuaternion(QA);
        QA.multiply(host.headRel).multiply(NODQ.setFromEuler(NOD));
        host.head.parent.updateWorldMatrix(true, false);
        host.head.parent.getWorldQuaternion(QB);
        QA.premultiply(QB.invert());
        host.head.quaternion.slerp(QA, host.face);
      }
    }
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
    const shared = teamColors.length > 2;
    podiums.forEach((p, i) => {
      const on = shared ? activeTeam != null : activeTeam === i;
      if (shared && on) p.color.copy(teamColors[activeTeam]);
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

  // ---------- Participants et buzzers ----------
  // Une fille (abaya et hijab blancs) et un garçon (qamis blanc), créés avec
  // Meshy AI, se tiennent à gauche et à droite, chacun derrière son buzzer
  // (Meshy aussi). Le menu choisit qui est de quel côté. Le blanc de leurs
  // habits et le dôme du buzzer prennent la couleur de leur équipe ; à 3 ou 4
  // équipes, les deux prennent celle de l'équipe qui répond.
  // Animations Meshy : attente, réflexion, joie, applaudissements, déception,
  // victoire. L'appui sur le buzzer est fait en code (le bras côté centre va poser
  // la main sur le dôme, qui s'enfonce et s'allume).
  const PART_FILES = { fille: 'fille.glb', garcon: 'garcon.glb' };
  const PART_H = () => tileSize * 1.45;
  // Ils sont plus en avant sur la scène que le présentateur, chacun sur une
  // petite estrade (RISER), entre la carte de son équipe et le présentateur,
  // de trois quarts : tournés vers le centre sans être tout à fait de face.
  // Les cotes laissent leur visage et le haut du pupitre entre les cartes des
  // équipes (en haut) et les réponses (en bas).
  const PART_Z = () => tileSize * 0.45;
  const RISER = { h: 0.3, w: 0.72, d: 0.9, z: 0.1 };   // unités de tileSize
  const PART_TURN = 0.32;
  // Pupitre (unités de PART_H) : largeur, profondeur, hauteur, distance de son
  // centre au participant. Son dos reste devant le corps : pas de collision.
  const LECTERN = { w: 0.42, d: 0.17, h: 0.5, z: 0.27 };
  // Buzzer devant la main du côté du présentateur (inner = sens de cette main en x local).
  const BUZZ = { x: 0.07, z: 0.23, d: 0.16 };
  const PART_CLIPS = {
    idle: ['Idle'],
    think: ['Idle'],
    joy: ['Victory_Fist_Pump', 'victory', 'Happy_Sway_Standing'],
    clap: ['Cheer_with_Both_Hands'],
    sad: ['Shrug'],
    win: ['Victory_Cheer']
  };
  const PART_MAX = { think: 4000, joy: 2600, clap: 2600, sad: 2200, win: 4500 };
  const PRESS = { down: 260, hold: 220, up: 380 };
  const VERDICT = { ok: new THREE.Color(0x2ecc40), ko: new THREE.Color(0xff2a2a), ms: 2600 };
  let parts = [null, null];                      // gauche, droite
  let partKinds = ['garcon', 'fille'];
  let partX = 1.75;                              // en unités de tileSize, suit la largeur de l'écran
  let partLoad = 0;                              // pour ignorer un chargement dépassé
  let buzzerSrc = null;

  // Le blanc des habits (peu saturé, clair) prend la couleur uTint ; uGlow allume
  // ce même blanc (le dôme du buzzer quand on appuie). uFace : rectangle du
  // visage (unités du fichier) laissé tel quel, pour ne pas colorer le blanc des yeux.
  function tintable(mat, face) {
    const u = { uTint: { value: new THREE.Color(1, 1, 1) }, uGlow: { value: 0 }, uFace: { value: face || new THREE.Vector4(0, 0, -1, -1) }, uFaceZ: { value: face ? face.z0 : 1e9 } };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vRest;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest = position;');
      sh.fragmentShader = 'varying vec3 vRest; uniform vec3 uTint; uniform float uGlow; uniform vec4 uFace; uniform float uFaceZ;\n'
        + sh.fragmentShader
          .replace('#include <map_fragment>', `#include <map_fragment>
            vec3 base = diffuseColor.rgb;
            float hi = max(base.r, max(base.g, base.b)), lo = min(base.r, min(base.g, base.b));
            float whiteK = smoothstep(0.42, 0.68, hi) * (1.0 - smoothstep(0.08, 0.2, (hi - lo) / (hi + 0.001)));
            vec2 fq = abs(vRest.xy - uFace.xy);
            if (vRest.z > uFaceZ && fq.x < uFace.z && fq.y < uFace.w) whiteK = 0.0;
            diffuseColor.rgb = mix(base, base * mix(vec3(1.0), uTint, 0.92), whiteK);`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uTint * whiteK * uGlow;');
    };
    return u;
  }

  function partBones(model) {
    const b = {};
    model.traverse((c) => {
      if (!c.isBone) return;
      const n = c.name.replace(/^mixamorig:?/, '');
      if (!b[n]) b[n] = c;
    });
    return b;
  }

  async function buildPart(kind, side) {
    const gltf = await loadGltf('part', PART_FILES[kind]);
    const model = gltf.scene;
    const H = PART_H();
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    const s = H / (size.y || 1);
    let uniforms = null;
    model.traverse((c) => {
      if (!c.isMesh) return;
      c.castShadow = true;
      c.frustumCulled = false;
      // visage : autour de l'os de la tête, dans la pose de base (unités du fichier)
      let face = null;
      if (c.isSkinnedMesh) {
        const sk = c.skeleton, i = sk.bones.findIndex((bn) => /Head$/.test(bn.name));
        if (i >= 0) {
          const hp = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());
          const hgt = size.y / model.scale.y;
          face = new THREE.Vector4(hp.x, hp.y + hgt * 0.085, hgt * 0.075, hgt * 0.06);
          face.z0 = hp.z + hgt * 0.02;
        }
      }
      c.material = c.material.clone();
      uniforms = tintable(c.material, face);
    });
    model.scale.setScalar(s);
    const lift = RISER.h * tileSize;
    model.position.y = -box.min.y * s + lift;
    const group = new THREE.Group();
    group.add(model);
    // estrade en bois bordée d'or, sous le participant et son pupitre
    const T = tileSize;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(RISER.w * T, lift, RISER.d * T),
      new THREE.MeshStandardMaterial({ color: 0x5a3219, roughness: 0.7 }));
    riser.position.set(0, lift / 2, RISER.z * T);
    riser.castShadow = riser.receiveShadow = true;
    group.add(riser);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(RISER.w * T * 1.02, T * 0.025, RISER.d * T * 1.02),
      new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.6, roughness: 0.35, emissive: 0x3a2808 }));
    trim.position.set(0, lift - T * 0.0125, RISER.z * T);
    group.add(trim);
    scene.add(group);
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    gltf.animations.forEach((clip) => { actions[clip.name] = mixer.clipAction(clip); });
    const idle = actions.Idle || Object.values(actions)[0];
    if (idle) { idle.timeScale = 0; idle.play(); }
    const bones = partBones(model);
    const p = {
      kind, side, group, model, mixer, actions, current: idle, backAt: 0, uniforms, H, s, bones,
      last: performance.now(), pressAt: 0, rest: 'idle',
      // gauche de la scène : main gauche (vers le centre) ; droite : main droite
      arm: side === 0 ? { upper: bones.LeftArm, fore: bones.LeftForeArm, hand: bones.LeftHand }
        : { upper: bones.RightArm, fore: bones.RightForeArm, hand: bones.RightHand },
      // l'autre main (côté extérieur), posée elle aussi sur le buzzer au repos
      arm2: side === 0 ? { upper: bones.RightArm, fore: bones.RightForeArm, hand: bones.RightHand }
        : { upper: bones.LeftArm, fore: bones.LeftForeArm, hand: bones.LeftHand },
      restW: 1
    };
    // Pose de départ des os que l'on retouche en code : remise à chaque image
    // (un os sans piste dans le clip garderait sinon la retouche précédente).
    const fingerBones = Object.keys(bones).filter((n) => /Hand(Thumb|Index|Middle|Ring|Pinky)[12]$/.test(n)).map((n) => bones[n]);
    p.touched = [bones.Spine1, p.arm.upper, p.arm.fore, p.arm.hand, p.arm2.upper, p.arm2.fore, p.arm2.hand, ...fingerBones]
      .filter(Boolean).map((b) => [b, b.quaternion.clone()]);
    p.buzzer = buildBuzzer(group, H, side === 0 ? 1 : -1);
    p.buzzer.group.position.y = lift;
    placePart(p);
    return p;
  }

  // Pupitre en bois devant le participant (panneau avant à la couleur de son
  // équipe), avec le buzzer Meshy posé dessus, devant la main du côté du présentateur. Le
  // participant se tient juste derrière, sans le toucher (voir LECTERN).
  function buildBuzzer(parent, H, inner) {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b3d1e, roughness: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x4a2812, roughness: 0.65 });
    const gold = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.6, roughness: 0.35, emissive: 0x3a2808 });
    const panelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0x000000 });
    const L = LECTERN, w = L.w * H, d = L.d * H, h = L.h * H;
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    add(new THREE.BoxGeometry(w * 1.12, H * 0.035, d * 1.25), dark, 0, H * 0.0175, 0);          // socle
    add(new THREE.BoxGeometry(w, h - H * 0.07, d), wood, 0, H * 0.035 + (h - H * 0.07) / 2, 0); // corps
    add(new THREE.BoxGeometry(w * 0.8, h * 0.55, H * 0.012), panelMat, 0, h * 0.5, d / 2 + H * 0.006); // panneau d'équipe
    [-1, 1].forEach((k) => add(new THREE.BoxGeometry(H * 0.012, h * 0.62, H * 0.016), gold, k * w * 0.42, h * 0.5, d / 2 + H * 0.008));
    add(new THREE.BoxGeometry(w * 0.86, H * 0.012, H * 0.016), gold, 0, h * 0.5 + h * 0.31, d / 2 + H * 0.008);
    add(new THREE.BoxGeometry(w * 0.86, H * 0.012, H * 0.016), gold, 0, h * 0.5 - h * 0.31, d / 2 + H * 0.008);
    const top = add(new THREE.BoxGeometry(w * 1.1, H * 0.035, d * 1.2), dark, 0, h - H * 0.0175, 0); // plateau
    top.castShadow = true;
    const holder = new THREE.Group();
    holder.position.set(inner * BUZZ.x * H, h, BUZZ.z * H - L.z * H);
    g.add(holder);
    let uniforms = null;
    if (buzzerSrc) {
      const b = buzzerSrc.clone(true);
      const box = new THREE.Box3().setFromObject(b);
      const sz = new THREE.Vector3(); box.getSize(sz);
      const k = (H * BUZZ.d) / (Math.max(sz.x, sz.z) || 1);
      b.scale.setScalar(k);
      const c = new THREE.Vector3(); box.getCenter(c);
      b.position.set(-c.x * k, -box.min.y * k, -c.z * k);
      b.traverse((m) => {
        if (!m.isMesh) return;
        m.castShadow = true;
        m.material = m.material.clone();
        uniforms = tintable(m.material, null);
      });
      holder.add(b);
    }
    const light = new THREE.PointLight(0xffffff, 0, H * 1.2, 2);
    light.position.y = H * 0.2;
    holder.add(light);
    g.position.set(0, 0, L.z * H);
    parent.add(g);
    return { group: g, top: holder, uniforms, light, panelMat, glow: 0, inner };
  }

  function placePart(p) {
    const sx = p.side === 0 ? -1 : 1;
    p.group.position.set(sx * partX * tileSize, 0, PART_Z());
    p.group.rotation.y = -sx * PART_TURN;
  }

  // La place des participants suit la largeur de l'image (beamer 16/9, 4/3…).
  function fitParts() {
    if (!camera) return;
    const dist = camera.position.z - PART_Z();
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * camera.aspect / tileSize;
    partX = Math.min(1.75, Math.max(1.4, half - 1.5));
    parts.forEach((p) => p && placePart(p));
  }

  function partColor(p) {
    if (!teamColors.length) return null;
    if (teamColors.length === 2) return teamColors[p.side];
    return activeTeam != null ? teamColors[activeTeam] : null;
  }

  function playPart(p, type) {
    const names = (PART_CLIPS[type] || []).filter((n) => p.actions[n]);
    const next = names.length ? p.actions[names[Math.floor(Math.random() * names.length)]] : null;
    if (!next) return;
    next.reset();
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.play();
    if (p.current && p.current !== next) next.crossFadeFrom(p.current, 0.3, false);
    p.current = next;
    p.backAt = performance.now() + Math.min(PART_MAX[type] || 3000, next.getClip().duration * 1000);
  }

  // Au repos : la première image de « Idle », figée (pas de balancement ni de
  // tête qui tourne) ; les deux mains sont posées sur le buzzer par REST_HANDS.
  function partRest(p) {
    return p.actions.Idle || Object.values(p.actions)[0];
  }

  const PP = new THREE.Vector3(), PE = new THREE.Vector3(), PT = new THREE.Vector3();
  const PA = new THREE.Vector3(), PB = new THREE.Vector3();
  const PQ = new THREE.Quaternion(), PW = new THREE.Quaternion(), PPQ = new THREE.Quaternion();
  // Mains sur le buzzer (repère du dôme, en unités de H) : de part et d'autre
  // du sommet, le poignet un peu en retrait pour que les doigts couvrent le dôme.
  // Poignets sur l'arrière du dôme, doigts vers l'avant (vers le public), paume posée dessus.
  // (unités de H) poignet : x, z, hauteur au-dessus du dôme up ; doigts : fx, fz, fup
  const REST_HANDS = { x: 0.045, z: -0.055, up: 0.03, fx: 0.035, fz: 0.045, fup: 0.012 };
  const HD = new THREE.Vector3(), HN = new THREE.Vector3(), HM = new THREE.Vector3(), HI = new THREE.Vector3(), HK = new THREE.Vector3();
  const HC = new THREE.Vector3(), HQ = new THREE.Quaternion();
  // Tourne la main pour que les doigts aillent vers C (monde) et que la paume
  // regarde vers le bas (posée sur le dôme), dosé par w.
  function handTo(p, arm, C, w) {
    const pre = p.bones[arm.hand.name.replace(/^mixamorig:?/, '')] ? arm.hand.name.replace(/^mixamorig:?/, '') : null;
    const b = (n) => p.bones[pre + n];
    const mid = b('Middle1'), idx = b('Index1'), pin = b('Pinky1');
    if (!pre || !mid || !idx || !pin || w <= 0) return;
    const hand = arm.hand;
    const anim = hand.quaternion.clone();
    const left = pre.startsWith('Left');
    for (let step = 0; step < 2; step++) {
      hand.updateMatrixWorld(true);
      hand.getWorldPosition(HK);
      mid.getWorldPosition(HM);
      HD.subVectors(HM, HK).normalize();              // axe des doigts actuel
      HC.subVectors(C, HK).normalize();               // axe voulu
      if (step === 0) {
        HQ.setFromUnitVectors(HD, HC);
      } else {
        idx.getWorldPosition(HI);
        pin.getWorldPosition(HN);
        HI.sub(HN);                                     // travers de la main (auriculaire → index)
        HN.crossVectors(HD, HI).normalize();            // normale de la paume
        if (!left) HN.negate();
        // paume voulue : vers le bas, sans composante le long des doigts
        HI.set(0, -1, 0).addScaledVector(HD, HD.y).normalize();
        HN.addScaledVector(HD, -HN.dot(HD)).normalize();
        HQ.setFromUnitVectors(HN, HI);
      }
      hand.getWorldQuaternion(PW);
      hand.parent.getWorldQuaternion(PPQ);
      hand.quaternion.copy(PPQ.invert().multiply(HQ).multiply(PW));
    }
    hand.quaternion.copy(anim.slerp(hand.quaternion, w));
  }
  // Petit IK sur le bras et l'avant-bras : amène le poignet sur PT (monde), dosé par w.
  function armTo(arm, w) {
    const { upper, fore, hand } = arm;
    if (!upper || !fore || !hand || w <= 0) return;
    const chain = [fore, upper];
    const anim = chain.map((b) => b.quaternion.clone());
    for (let it = 0; it < 8; it++) {
      for (const b of chain) {
        b.updateMatrixWorld(true);
        b.getWorldPosition(PP);
        hand.getWorldPosition(PE);
        PA.subVectors(PE, PP).normalize();
        PB.subVectors(PT, PP).normalize();
        PQ.setFromUnitVectors(PA, PB);
        b.getWorldQuaternion(PW);
        b.parent.getWorldQuaternion(PPQ);
        b.quaternion.copy(PPQ.invert().multiply(PQ).multiply(PW));
      }
    }
    chain.forEach((b, i) => b.quaternion.copy(anim[i].slerp(b.quaternion, w)));
  }

  // ---- Collision mains / buzzer ----
  // Carte des hauteurs du buzzer (dôme + socle), mesurée une fois par rayons
  // verticaux dans le repère du dôme ; une articulation de la main sous cette
  // surface (plus l'épaisseur des doigts) la traverse.
  const HM_N = 25;
  const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
  const RAY = new THREE.Raycaster(), RO = new THREE.Vector3(), RL = new THREE.Vector3();
  function buzzerHeights(p) {
    const b = p.buzzer, top = b.top, H = p.H;
    const half = H * BUZZ.d * 0.75;
    const map = new Float32Array(HM_N * HM_N).fill(-1e9);
    const meshes = [];
    top.traverse((o) => { if (o.isMesh) meshes.push(o); });
    top.updateMatrixWorld(true);
    RAY.far = H * 2;
    for (let i = 0; i < HM_N; i++) {
      for (let j = 0; j < HM_N; j++) {
        const x = -half + (2 * half * i) / (HM_N - 1), z = -half + (2 * half * j) / (HM_N - 1);
        RO.set(x, H * 0.6, z);
        top.localToWorld(RO);
        RAY.set(RO, RL.set(0, -1, 0));
        const hit = RAY.intersectObjects(meshes, false)[0];
        if (hit) map[i * HM_N + j] = top.worldToLocal(hit.point.clone()).y;
      }
    }
    b.hmap = { map, half };
  }
  // Hauteur du buzzer en (x, z) (repère du dôme) ; très basse hors du buzzer.
  function heightAt(b, x, z) {
    const { map, half } = b.hmap;
    const fx = ((x + half) / (2 * half)) * (HM_N - 1), fz = ((z + half) / (2 * half)) * (HM_N - 1);
    if (fx < 0 || fz < 0 || fx > HM_N - 1 || fz > HM_N - 1) return -1e9;
    const i = Math.min(HM_N - 2, Math.floor(fx)), j = Math.min(HM_N - 2, Math.floor(fz));
    const u = fx - i, v = fz - j;
    const h = (a, c) => map[a * HM_N + c];
    // moitié case la plus haute, moitié interpolation : rien ne passe sur les bords
    return Math.max(h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)) * 0.5
      + ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) * 0.5;
  }
  const JP = new THREE.Vector3(), JQ = new THREE.Vector3();
  // De combien la main (poignet, doigts et bouts des doigts) s'enfonce dans le buzzer.
  function handDepth(p, arm) {
    const b = p.buzzer, top = b.top, skin = p.H * 0.014;
    const pre = arm.hand.name.replace(/^mixamorig:?/, '');
    let worst = 0;
    const test = (v) => {
      top.worldToLocal(JQ.copy(v));
      const d = heightAt(b, JQ.x, JQ.z) + skin - JQ.y;
      if (d > worst) worst = d;
    };
    arm.hand.updateMatrixWorld(true);
    arm.hand.getWorldPosition(JP); test(JP);
    // la paume : poignet et jointures (les doigts se plient ensuite sur le dôme)
    for (const f of FINGERS) {
      const bone = p.bones[pre + f + 1];
      if (bone && f !== 'Thumb') { bone.getWorldPosition(JP); test(JP); }
    }
    return worst * top.matrixWorld.getMaxScaleOnAxis();
  }
  // Chaque doigt (et le pouce) qui entre dans le buzzer est replié vers le haut
  // pour suivre la surface (petit IK sur ses deux premières phalanges).
  const FA = new THREE.Vector3(), FB = new THREE.Vector3(), FT = new THREE.Vector3(), FE = new THREE.Vector3();
  function fingersOnDome(p, arm, w) {
    const b = p.buzzer, top = b.top, skin = p.H * 0.012;
    const pre = arm.hand.name.replace(/^mixamorig:?/, '');
    arm.hand.updateMatrixWorld(true);
    for (const f of FINGERS) {
      const b1 = p.bones[pre + f + 1], b2 = p.bones[pre + f + 2], b3 = p.bones[pre + f + 3];
      if (!b1 || !b2 || !b3) continue;
      // bout du doigt : prolongement de la dernière phalange
      const tipOf = (out) => { b3.getWorldPosition(out); b2.getWorldPosition(FA); return out.addScaledVector(out.clone().sub(FA), 0.7); };
      tipOf(FT);
      top.worldToLocal(FE.copy(FT));
      const need = heightAt(b, FE.x, FE.z) + skin - FE.y;
      b3.getWorldPosition(FB); top.worldToLocal(FB);
      const need3 = heightAt(b, FB.x, FB.z) + skin - FB.y;
      if (need <= 0 && need3 <= 0) continue;
      FE.y += Math.max(need, need3, 0);
      top.localToWorld(FE);                           // cible du bout du doigt (monde)
      const anim = [b1, b2].map((bn) => bn.quaternion.clone());
      for (let it = 0; it < 5; it++) {
        for (const bn of [b2, b1]) {
          bn.updateMatrixWorld(true);
          bn.getWorldPosition(FA);
          tipOf(FT);
          PA.subVectors(FT, FA).normalize();
          PB.subVectors(FE, FA).normalize();
          PQ.setFromUnitVectors(PA, PB);
          bn.getWorldQuaternion(PW);
          bn.parent.getWorldQuaternion(PPQ);
          bn.quaternion.copy(PPQ.invert().multiply(PQ).multiply(PW));
        }
      }
      [b1, b2].forEach((bn, i) => bn.quaternion.copy(anim[i].slerp(bn.quaternion, w)));
    }
  }
  // Pose une main : bras (IK) puis orientation ; si elle entre dans le buzzer,
  // on remonte la cible d'autant et on recommence depuis la pose animée.
  function placeHand(p, arm, wrist, fingers, w) {
    if (w <= 0) return;
    const saved = [arm.upper, arm.fore, arm.hand].map((bn) => bn && bn.quaternion.clone());
    let lift = 0;
    for (let it = 0; it < 4; it++) {
      if (it) [arm.upper, arm.fore, arm.hand].forEach((bn, i) => bn && bn.quaternion.copy(saved[i]));
      PT.copy(wrist); PT.y += lift;
      armTo(arm, w);
      const aim = fingers.clone(); aim.y += lift;
      handTo(p, arm, aim, w);
      const d = handDepth(p, arm);
      if (d < p.H * 0.002) break;
      lift += d + p.H * 0.003;
    }
    fingersOnDome(p, arm, w);
  }

  // Repos : les deux mains sur le buzzer, posées d'après la forme réelle du
  // dôme (carte des hauteurs) : poignet sur l'arrière, doigts qui descendent
  // sur l'avant. Appui (w de 0 à 1) : la main côté présentateur se lève un peu
  // et vient frapper le sommet du dôme.
  function onDome(b, x, z, up) {
    const h = heightAt(b, x, z);
    return new THREE.Vector3(x, (h > -1e6 ? h : 0) + up, z);
  }
  function handsOnBuzzer(p, w, now) {
    const H = p.H, b = p.buzzer, top = b.top, inner = b.inner, r = p.restW;
    if (!b.hmap) buzzerHeights(p);
    // respiration légère (avant l'IK, pour que les mains restent bien posées)
    if (p.bones.Spine1) {
      p.bones.Spine1.rotateX((Math.sin(now / 900 + p.side) * 0.012 + 0.06) * r + 0.06 * w);
      p.bones.Spine1.updateMatrixWorld(true);
    }
    const R = REST_HANDS;
    if (r > 0 && p.arm2) {
      // pendant l'appui, l'autre main glisse un peu sur le côté pour laisser la place
      const sx = -inner * (R.x + 0.03 * w) * H, fx = -inner * (R.fx + 0.035 * w) * H;
      const wr = top.localToWorld(onDome(b, sx, R.z * H, R.up * H));
      const fg = top.localToWorld(onDome(b, fx, R.fz * H, R.fup * H));
      placeHand(p, p.arm2, wr, fg, r);
    }
    const wi = Math.max(r, w);
    if (wi <= 0) return;
    const k = w * w * (3 - 2 * w);
    const rest = onDome(b, inner * R.x * H, R.z * H, R.up * H);
    const press = onDome(b, inner * H * 0.015, -H * 0.045, H * 0.045);
    const wr = rest.lerp(press, k);
    wr.y += H * 0.07 * Math.sin(Math.PI * Math.min(1, w * 1.25)) * (1 - k);
    const fRest = onDome(b, inner * R.fx * H, R.fz * H, R.fup * H);
    const fPress = onDome(b, inner * H * 0.015, H * 0.05, H * 0.01);
    placeHand(p, p.arm, top.localToWorld(wr), top.localToWorld(fRest.lerp(fPress, k)), wi);
  }

  function updateParts(now) {
    for (const p of parts) {
      if (!p) continue;
      const dt = Math.min((now - p.last) / 1000, 0.1);
      p.last = now;
      if (now >= p.backAt) {
        const rest = partRest(p);
        if (rest && p.current !== rest) {
          rest.reset();
          rest.setLoop(THREE.LoopRepeat, Infinity);
          rest.enabled = true;
          rest.setEffectiveWeight(1);
          rest.timeScale = 0;
          rest.time = 0;
          rest.play();
          if (p.current) rest.crossFadeFrom(p.current, 0.4, false);
          p.current = rest;
        }
      }
      p.touched.forEach(([b, q]) => b.quaternion.copy(q));
      p.mixer.update(dt);
      // les mains quittent le buzzer pendant les réactions (joie, applaudissements…)
      const resting = p.current === partRest(p);
      p.restW += ((resting ? 1 : 0) - p.restW) * Math.min(1, dt * 7);
      // appui sur le buzzer
      let w = 0;
      if (p.pressAt) {
        const t = now - p.pressAt, { down, hold, up } = PRESS;
        const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
        w = t < down ? ease(t / down) : t < down + hold ? 1 : ease(1 - (t - down - hold) / up);
        if (t >= down && !p.buzzer.hit) { p.buzzer.hit = true; p.buzzer.glow = 1; }
        if (t > down + hold + up) p.pressAt = 0;
      }
      handsOnBuzzer(p, w, now);
      // le dôme s'enfonce sous la main, puis reste allumé un moment
      const b = p.buzzer;
      b.top.scale.y = 1 - 0.12 * Math.max(0, w * 2 - 1);
      b.glow = Math.max(0, b.glow - dt * 0.7);
      const col = partColor(p);
      const on = col && activeTeam != null && (teamColors.length === 2 ? activeTeam === p.side : true);
      const tint = col || WHITE;
      p.uniforms && p.uniforms.uTint.value.lerp(tint, Math.min(1, dt * 6));
      // Verdict : le dôme devient vert (juste) ou rouge (faux) et brille un moment.
      const v = b.verdict && now < b.verdict.until ? b.verdict : null;
      if (b.verdict && !v) b.verdict = null;
      const domeTint = v ? v.color : tint;
      const flash = v ? 0.9 + 0.5 * Math.max(0, 1 - (now - v.at) / 600) + Math.sin(now / 140) * 0.15 : 0;
      if (b.uniforms) {
        b.uniforms.uTint.value.lerp(domeTint, Math.min(1, dt * (v ? 20 : 6)));
        b.uniforms.uGlow.value = v ? flash : 0.15 + (on ? 0.25 + Math.sin(now / 250) * 0.1 : 0) + b.glow * 1.2;
      }
      b.panelMat.color.copy(tint);
      b.panelMat.emissive.copy(tint).multiplyScalar(on ? 0.35 + Math.sin(now / 250) * 0.1 : 0.08);
      b.light.color.copy(domeTint);
      b.light.intensity = v ? flash * 1.1 : b.glow * 2.2 + (on ? 0.35 : 0);
    }
  }

  async function buildParts() {
    const load = ++partLoad;
    if (!buzzerSrc) {
      try { buzzerSrc = (await loadGltf('part', 'buzzer.glb')).scene; } catch (err) { console.warn('Scene3D: buzzer non chargé', err); }
    }
    const built = await Promise.all(partKinds.map((k, side) => buildPart(k, side).catch((err) => {
      console.warn('Scene3D: participant non chargé', k, err);
      return null;
    })));
    if (load !== partLoad) { built.forEach((p) => p && scene.remove(p.group)); return; }
    parts.forEach((p) => p && scene.remove(p.group));
    parts = built;
    // La lanterne de l'équipe se pose sur le coin du pupitre (sa table ronde disparaît).
    podiums.forEach((pd, side) => {
      const p = parts[side];
      const k = 0.55;
      pd.group.children.forEach((c) => { if (c.isMesh) c.visible = !p; });
      if (!p) { scene.add(pd.group); pd.group.position.set((side ? 1 : -1) * tileSize * 1.6, 0, tileSize * 0.2); pd.group.scale.setScalar(1); pd.group.rotation.set(0, 0, 0); return; }
      p.buzzer.group.add(pd.group);
      pd.group.position.set(-p.buzzer.inner * LECTERN.w * p.H * 0.33, LECTERN.h * p.H - tileSize * 0.2 * k, -LECTERN.d * p.H * 0.1);
      pd.group.rotation.set(0, 0, 0);
      pd.group.scale.setScalar(k);
    });
    const visible = podiums.length && podiums[0].group.visible;
    parts.forEach((p) => { if (p) p.group.visible = visible; });
    fitParts();
  }

  // Côté (0 gauche, 1 droite) du participant qui joue pour l'équipe i.
  const sideOf = (i) => (i == null ? null : i % 2);

  // ---------- Décor ----------

  // Mur à arches brisées, claveaux rouges et crème, frise d'étoiles et merlons.
  // Origine : au milieu, à la hauteur du haut des colonnes.
  function buildArcade(bays, span) {
    const T = tileSize;
    const a = span * 0.4;           // demi-largeur de l'ouverture
    const R = a * 1.25;             // chaque côté de l'arche est un arc de cercle
    const ring = T * 0.12;          // épaisseur des claveaux
    const wallTop = T * 0.8, friezeTop = T * 0.98;
    const halfW = (bays * span) / 2 + T * 0.2;
    const group = new THREE.Group();

    // Point de l'arche : side = -1 ou 1, u = 0 (sur la colonne) à 1 (la pointe)
    const archPoint = (cx, side, u, out) => {
      const r = R + out;
      const angle = u * Math.acos((R - a) / r);
      return new THREE.Vector2(cx + side * (r * Math.cos(angle) - (R - a)), r * Math.sin(angle));
    };
    const rect = (x1, y1, x2, y2) => new THREE.Shape([[x1, y1], [x2, y1], [x2, y2], [x1, y2]].map(([x, y]) => new THREE.Vector2(x, y)));
    const star = (cx, cy, r) => new THREE.Shape(Array.from({ length: 16 }, (_, i) => {
      const k = i % 2 ? r * 0.72 : r;
      return new THREE.Vector2(cx + k * Math.cos(i * Math.PI / 8), cy + k * Math.sin(i * Math.PI / 8));
    }));
    // Toutes les formes d'une même couleur font un seul objet
    const add = (shapes, depth, color, opts = {}) => {
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts })
      );
      mesh.position.z = -depth / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const wall = [], cream = [], red = [], gold = [], merlons = [];
    const STONES = 7;               // claveaux de chaque côté
    for (let b = 0; b < bays; b++) {
      const cx = (b - (bays - 1) / 2) * span;
      const x1 = b === 0 ? -halfW : cx - span / 2;
      const x2 = b === bays - 1 ? halfW : cx + span / 2;
      const outline = [new THREE.Vector2(x1, 0), new THREE.Vector2(x1, wallTop), new THREE.Vector2(x2, wallTop), new THREE.Vector2(x2, 0)];
      for (let i = 0; i <= 16; i++) outline.push(archPoint(cx, 1, i / 16, 0));
      for (let i = 15; i >= 0; i--) outline.push(archPoint(cx, -1, i / 16, 0));
      wall.push(new THREE.Shape(outline));
      [-1, 1].forEach((side) => {
        for (let k = 0; k < STONES; k++) {
          const us = [0, 0.5, 1].map((t) => (k + t) / STONES);
          (k % 2 ? cream : red).push(new THREE.Shape([
            ...us.map((u) => archPoint(cx, side, u, 0)),
            ...us.reverse().map((u) => archPoint(cx, side, u, ring))
          ]));
        }
      });
    }
    // Une étoile entre deux arches, puis la frise
    for (let b = 1; b < bays; b++) gold.push(star((b - bays / 2) * span, T * 0.6, T * 0.09));
    const count = bays * 5;
    for (let i = 0; i < count; i++) gold.push(star(((i + 0.5) / count * 2 - 1) * halfW, (wallTop + friezeTop) / 2, T * 0.062));
    const trims = [rect(-halfW, wallTop - T * 0.015, halfW, wallTop + T * 0.015), rect(-halfW, friezeTop - T * 0.015, halfW, friezeTop + T * 0.02)];
    const teeth = bays * 4, w = (2 * halfW) / teeth;
    for (let i = 0; i < teeth; i++) {
      const x = -halfW + (i + 0.5) * w, y = friezeTop;
      merlons.push(new THREE.Shape([[-0.4, 0], [0.4, 0], [0.4, 0.07], [0.22, 0.07], [0.22, 0.13], [0, 0.19], [-0.22, 0.13], [-0.22, 0.07], [-0.4, 0.07]]
        .map(([px, py]) => new THREE.Vector2(x + px * w, y + py * T))));
    }

    const GOLDEN = { emissive: 0x6b4a10 };
    add(wall, T * 0.2, 0xe6cfa4);
    add([rect(-halfW, wallTop, halfW, friezeTop)], T * 0.2, 0x14524f);
    add(cream, T * 0.26, 0xf6e8cc);
    add(red, T * 0.26, 0xa63f26);
    add(gold, T * 0.23, GOLD, GOLDEN);
    add(trims, T * 0.25, GOLD, GOLDEN);
    group.children[group.children.length - 1].castShadow = false;   // sinon : un trait noir sur le mur
    add(merlons, T * 0.12, 0xe6cfa4);
    return group;
  }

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

    // Arcade du fond : des colonnes qui portent un mur percé d'arches brisées
    const bays = 4;
    for (let i = 0; i <= bays; i++) {
      const col = cloneScaledToHeight(column, stone, colH);
      col.scale.x *= 0.7;
      col.scale.z *= 0.7;
      col.position.set(-edge + (i * 2 * edge) / bays, 0, -edge);
      scene.add(col);
    }
    const arcade = buildArcade(bays, (2 * edge) / bays);
    arcade.position.set(0, colH, -edge);
    scene.add(arcade);

    // Emplacements des lanternes de la salle (objectif commun) : le long du
    // fond, puis sur les côtés en avançant vers la caméra.
    hallSlots = [];
    for (let i = 0; i < 4; i++) hallSlots.push([-edge + ((i + 0.5) * 2 * edge) / 4, -edge + tileSize * 0.35]);
    for (let k = 0; k < 6; k++) {
      const z = -edge + tileSize * (0.9 + k * 0.75);
      hallSlots.push([-edge + tileSize * 0.2, z], [edge - tileSize * 0.2, z]);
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
    // On le voit à travers une arche.
    const moonR = tileSize * 0.36;
    const moonZ = -edge - tileSize * 3;
    const moon = new THREE.Mesh(new THREE.CircleGeometry(moonR, 40), new THREE.MeshBasicMaterial({ color: 0xfff1b0, fog: false }));
    moon.position.set(-tileSize * 2.6, tileSize * 2.05, moonZ);
    scene.add(moon);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(moonR * 0.85, 40), new THREE.MeshBasicMaterial({ color: 0x170d2c, fog: false }));
    shade.position.set(moon.position.x + moonR * 0.4, moon.position.y + moonR * 0.15, moonZ + 0.01);
    scene.add(shade);

    podiums = [buildPodium(-tileSize * 1.6), buildPodium(tileSize * 1.6)];
  }

  // ---------- Cadrage : le visage reste sous la bulle ----------

  // La bulle de question est plus ou moins haute selon le texte et l'écran.
  // game.js donne le bas de la bulle (en pixels) ; si la tête de l'animateur
  // passe derrière, toute l'image descend doucement, juste ce qu'il faut.
  let clearTop = 0;     // rien de l'animateur au-dessus de cette ligne (0 = pas de bulle)
  let viewShift = 0;    // décalage actuel de l'image vers le bas, en pixels
  let hostAt = 0.5;     // place de l'animateur dans la largeur (0.5 = au milieu)
  const HEAD_TOP = new THREE.Vector3();

  function applyViewShift() {
    const w = container.clientWidth, h = container.clientHeight;
    camera.setViewOffset(w, h, (0.5 - hostAt) * w, -viewShift, w, h);
  }

  function updateViewShift(dt) {
    let target = 0;
    if (host && clearTop) {
      HEAD_TOP.set(0, host.mixer ? DAIS_H() + host.H : HOST_H(), HOST_Z()).project(camera);
      const headY = (1 - HEAD_TOP.y) / 2 * container.clientHeight - viewShift;
      target = Math.max(0, clearTop - headY);
    }
    if (target === viewShift) return;
    viewShift += (target - viewShift) * Math.min(1, dt / 150);
    if (Math.abs(target - viewShift) < 0.5) viewShift = target;
    applyViewShift();
  }

  function tick() {
    const now = performance.now();
    updateViewShift(now - lastTick);
    lastTick = now;
    updateLantern(now);
    updateHost(now);
    updatePodiums(now);
    updateParts(now);
    updateHallLanterns(now);
    renderer.render(scene, camera);
  }

  function onResize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    applyViewShift();
    fitParts();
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
        sun.shadow.normalBias = tileSize * 0.02;   // sinon : rayures sur les colonnes et le tapis

        lantern = buildLantern(0x4fc3f7);
        try { await buildHost(); } catch (err) { console.warn('Scene3D: animateur non chargé, la lanterne reste seule', err); }
        await buildParts();
      } catch (err) {
        console.error('Scene3D: échec du chargement des modèles', err);
        return false;
      }

      ready = true;
      renderer.setAnimationLoop(tick);
      return true;
    },

    isReady: () => ready,

    // Mode équipe : teams = [{ color }, …] ou null pour masquer les lanternes.
    // À 2 équipes, chaque lanterne est celle d'une équipe ; à 3 ou 4, les deux
    // lanternes prennent la couleur de l'équipe qui répond.
    setTeams(teams) {
      if (!ready) return;
      teamColors = teams ? teams.map((t) => new THREE.Color(t.color)) : [];
      podiums.forEach((p, i) => {
        p.group.visible = !!teams;
        if (teams && teams.length === 2) p.color.copy(teamColors[i]);
      });
      parts.forEach((p) => { if (p) { p.group.visible = !!teams; p.rest = 'idle'; } });
      activeTeam = null;
    },

    // L'équipe dont c'est le tour : son participant réfléchit, les autres attendent.
    setActiveTeam(i) {
      activeTeam = i;
      const side = teamColors.length === 2 ? sideOf(i) : null;
      parts.forEach((p) => { if (p) p.rest = i != null && (side == null || side === p.side) ? 'think' : 'idle'; });
    },
    // Côtés des participants : ['garcon', 'fille'] = garçon à gauche, fille à droite.
    setCharacters(kinds) {
      if (!kinds || kinds.join() === partKinds.join()) return;
      partKinds = kinds.slice(0, 2);
      if (ready) buildParts();
    },
    // L'équipe i appuie sur son buzzer.
    press(i) {
      const p = parts[sideOf(i)];
      if (!p) return;
      p.pressAt = performance.now();
      p.buzzer.hit = false;
      p.backAt = 0;
    },
    // Verdict sur le buzzer de l'équipe i : vert si ok, rouge sinon.
    verdict(i, ok) {
      const p = parts[sideOf(i)];
      if (!p) return;
      const at = performance.now();
      p.buzzer.verdict = { color: ok ? VERDICT.ok : VERDICT.ko, at, until: at + VERDICT.ms };
    },
    // Réaction des participants : 'happy' / 'sad' pour l'équipe i (après l'appui),
    // 'finale' avec la liste des équipes gagnantes.
    cheer(type, i, winners) {
      const delay = (p) => Math.max(0, p.pressAt ? p.pressAt + PRESS.down + PRESS.hold + PRESS.up - performance.now() : 0);
      parts.forEach((p) => {
        if (!p) return;
        let t = null;
        if (type === 'finale') {
          const mine = teamColors.length === 2 ? [p.side] : [0, 1, 2, 3].filter((k) => sideOf(k) === p.side);
          t = winners && winners.some((w) => mine.includes(w)) ? 'win' : 'clap';
        } else if (sideOf(i) === p.side) t = type === 'happy' ? 'joy' : 'sad';
        else if (type === 'happy' && teamColors.length === 2) t = 'clap';
        p.rest = 'idle';
        if (t) setTimeout(() => playPart(p, t), delay(p));
      });
    },
    setClearTop(px) { clearTop = px; },
    // Téléphone couché : l'animateur se tient à gauche, les questions sont à droite.
    setHostAt(x) {
      if (x === hostAt) return;
      hostAt = x;
      if (camera) applyViewShift();
    },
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
      // 'question' : nouvelle question ; 'clue' : nouvel indice.
      const lanternType = (type === 'hello' || type === 'question' || type === 'clue') ? 'talk' : type;
      const durations = { talk: 400, happy: 900, sad: 600, finale: 1800 };
      startAnim(lanternType, durations[lanternType] || 500);
      if (host && host.mixer) {
        if (type === 'clue') return;            // il continue de parler
        playHost(type === 'question' ? 'talk' : type);
        return;
      }
      if (type === 'question' || type === 'clue') type = 'talk';
      if (host) host.anim = { type, start: performance.now(), duration: { talk: 700, happy: 1100, sad: 900, finale: 2200 }[type] || 600 };
    },

    show() { if (container) container.style.display = 'block'; onResize(); },
    hide() { if (container) container.style.display = 'none'; }
  };
})();
