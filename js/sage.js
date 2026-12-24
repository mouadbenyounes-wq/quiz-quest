// Transforme le présentateur en vieux sage : longue barbe blanche qui couvre la
// bouche (on ne voit donc pas que ses lèvres ne bougent pas), moustache et sourcils.
// Tout est construit en code, dans la pose de base du modèle debout (unités du
// fichier : il mesure 1,9), puis accroché à l'os de la tête.
const Sage = (() => {
  const lerp = (a, b, t) => a + (b - a) * t;

  // Valeur lue dans une petite table [[v, valeur], ...], avec un passage adouci.
  function curve(table, v) {
    let i = 1;
    while (i < table.length - 1 && v > table[i][0]) i++;
    const [v0, a] = table[i - 1], [v1, b] = table[i];
    const t = Math.min(1, Math.max(0, (v - v0) / (v1 - v0)));
    return lerp(a, b, t * t * (3 - 2 * t));
  }

  function geometry(positions, colors, cols, rows) {
    const index = [];
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }

  // Teinte d'une mèche : le creux est plus gris que le dessus.
  function shade(colors, h) {
    const k = lerp(0.7, 0.95, h);
    colors.push(k, k * 0.98, k * 0.94);
  }

  // Barbe : des demi-anneaux empilés, de la mâchoire à la poitrine.
  const WIDTH = [[0, 0.176], [0.12, 0.192], [0.35, 0.178], [0.65, 0.128], [1.06, 0]];
  const FRONT = [[0, 0.195], [0.12, 0.236], [0.35, 0.225], [0.65, 0.16], [1.06, 0]];
  const CENTER = [[0, 0.02], [0.35, 0.03], [0.65, 0.1], [1, 0.21]];
  function beard() {
    const cols = 97, rows = 44, pos = [], col = [];
    for (let j = 0; j < rows; j++) {
      const v = j / (rows - 1);
      for (let i = 0; i < cols; i++) {
        const a = lerp(-1.95, 1.95, i / (cols - 1));       // 0 = devant
        const side = Math.min(1, Math.abs(a) / 1.5);
        // mèches : de grosses ondulations qui descendent en se courbant, et des fines
        const big = 0.5 + 0.5 * Math.sin(a * 11 + Math.sin(v * 5 + a * 2) * 1.3);
        const fine = 0.5 + 0.5 * Math.sin(a * 31 + Math.sin(v * 9 - a) * 1.6);
        const h = big * 0.7 + fine * 0.3;
        const r = 1 + (h - 0.5) * 0.075 * Math.min(1, v * 5);
        const top = lerp(1.462, 1.53, side * side);          // remonte vers les pattes
        const tip = 1.04 + 0.02 * side + (1 - h) * 0.012;     // pointe au milieu, mèches inégales
        const c = Math.cos(a);
        pos.push(
          Math.sin(a) * curve(WIDTH, v) * r,
          lerp(top, tip, v),
          curve(CENTER, v) + (c > 0 ? curve(FRONT, v) * r : 0.05) * c
        );
        shade(col, h);
      }
    }
    return geometry(pos, col, cols, rows);
  }

  // Touffe effilée le long d'une courbe (moustache, sourcils).
  function tuft(points, radius, twist) {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const cols = 25, rows = 26, pos = [], col = [];
    const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3();
    for (let j = 0; j < rows; j++) {
      const t = j / (rows - 1);
      path.getPoint(t, P); path.getTangent(t, T);
      B.set(0, 0, 1).addScaledVector(T, -T.z).normalize();
      N.crossVectors(B, T);
      for (let i = 0; i < cols; i++) {
        const a = (i / (cols - 1)) * Math.PI * 2;
        const h = 0.5 + 0.5 * Math.sin(a * 6 + t * twist);
        const r = curve(radius, t) * (1 + (h - 0.5) * 0.22);
        pos.push(
          P.x + (N.x * Math.cos(a) + B.x * Math.sin(a) * 0.8) * r,
          P.y + (N.y * Math.cos(a) + B.y * Math.sin(a) * 0.8) * r,
          P.z + (N.z * Math.cos(a) + B.z * Math.sin(a) * 0.8) * r
        );
        shade(col, h);
      }
    }
    return geometry(pos, col, cols, rows);
  }

  function dress(skin, head) {
    const bone = skin.skeleton.bones.indexOf(head);
    if (bone < 0) return;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
    const group = new THREE.Group();
    group.matrixAutoUpdate = false;
    group.matrix.copy(skin.skeleton.boneInverses[bone]);
    const parts = [beard()];
    [-1, 1].forEach((s) => {
      parts.push(
        // les pointes plongent dans la barbe : les deux ne font qu'un
        tuft([[s * 0.002, 1.466, 0.236], [s * 0.05, 1.458, 0.242], [s * 0.1, 1.415, 0.218], [s * 0.128, 1.34, 0.182], [s * 0.125, 1.25, 0.14]],
          [[0, 0.02], [0.25, 0.032], [0.6, 0.03], [1, 0.012]], 5 * s),
        tuft([[s * 0.034, 1.637, 0.2], [s * 0.075, 1.655, 0.193], [s * 0.12, 1.645, 0.172], [s * 0.158, 1.612, 0.13]],
          [[0, 0.009], [0.3, 0.017], [0.7, 0.014], [1, 0.002]], 9 * s)
      );
    });
    parts.forEach((geo) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      group.add(mesh);
    });
    head.add(group);
  }

  // Bout de shader : blanchit la barbe, les cheveux et les sourcils noirs de la
  // texture. vBase = position dans la pose de base, e = coordonnées dans l'œil.
  const HAIR_GLSL = `
    if (vBase.y > 1.305 && dot(e, e) > 1.2) {
      float lum = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
      diffuseColor.rgb = mix(vec3(0.74, 0.72, 0.69), diffuseColor.rgb, smoothstep(0.03, 0.14, lum));
    }`;

  // La texture a une peau naturelle, mais le rendu (sans correction gamma) la fait
  // virer au rouge vif : on corrige la peau seule, repérée à sa teinte.
  const SKIN = [0.66, 0.42, 0.30];
  const SKIN_GLSL = `
    {
      vec3 c = diffuseColor.rgb;
      float peau = smoothstep(0.25, 0.42, c.r) * (1.0 - smoothstep(0.42, 0.55, c.g / max(c.r, 0.001))) * smoothstep(0.3, 0.42, c.b / max(c.g, 0.001));
      diffuseColor.rgb = mix(c, vec3(${SKIN.join(', ')}) * pow(c.r / 0.73, 0.6), peau);
    }`;

  return { dress, HAIR_GLSL, SKIN, SKIN_GLSL };
})();
