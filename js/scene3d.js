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
    updateHallLanterns(now);
    renderer.render(scene, camera);
  }

  function onResize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    applyViewShift();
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
      activeTeam = null;
    },

    setActiveTeam(i) { activeTeam = i; },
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
