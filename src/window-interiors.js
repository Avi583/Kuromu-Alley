// Interior mapping for the upper-floor windows: each pane of glass looks into a
// virtual room box behind the wall, traced per pixel in the facade's shader, so
// the rooms shift with parallax as you walk. The room art lives in one atlas:
//   row 0  back walls (4 room types), opaque
//   row 1  what glows on those back walls (lamps, a TV screen), black elsewhere
//   row 2  furniture and people standing mid-room, cut out by alpha
import * as THREE from 'three';
import { makeCanvas, canvasTexture } from './texture-core.js';
import { mulberry32 } from './noise.js';

const C = 256; // atlas cell, px. A cell spans one facade cell: 3 m wide, 3.2 m tall.

// ------------------------------------------------------------------ atlas
export function genRoomAtlas(aniso) {
  const c = makeCanvas(C * 4, C * 3);
  const ctx = c.getContext('2d');
  const rng = mulberry32(907);
  const R = (a, b) => a + (b - a) * rng();
  const cell = (col, row, fn) => {
    ctx.save();
    ctx.translate(col * C, row * C);
    ctx.beginPath(); ctx.rect(0, 0, C, C); ctx.clip();
    fn();
    ctx.restore();
  };
  const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const disc = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const ellipse = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
  const glowAt = (x, y, r, col) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  // Painted wall with a soft vertical falloff. The top rows stay plain: the shader
  // samples them for the side walls' paint.
  const wall = (top, bottom) => {
    const g = ctx.createLinearGradient(0, 0, 0, C);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, C, C);
    rect(0, C - 10, C, 10, 'rgba(30,20,15,0.55)'); // skirting
  };
  const frame = (x, y, w, h, inner) => { rect(x - 3, y - 3, w + 6, h + 6, '#1d1a18'); rect(x, y, w, h, inner); };

  // --- row 0: back walls
  cell(0, 0, () => { // study: bookshelf, poster, desk
    wall('#c4b08f', '#a8946f');
    rect(16, 64, 96, C - 64, '#3e2818');
    for (let sy = 70; sy < C - 20; sy += 38) {
      let x = 22;
      while (x < 104) {
        const bw = R(4, 9), bh = R(20, 32);
        if (rng() < 0.85) rect(x, sy + 34 - bh, bw, bh, `hsl(${R(0, 360)},${R(25, 55)}%,${R(25, 55)}%)`);
        x += bw + R(0.5, 2);
      }
      rect(18, sy + 34, 92, 4, '#2a1a0f');
    }
    frame(148, 62, 66, 84, '#27104a');
    disc(181, 96, 18, '#ff4fa8'); rect(152, 112, 58, 30, '#0d6a8a');
    rect(128, 176, 116, 7, '#4b3424'); rect(132, 183, 5, C - 183, '#2c1e14'); rect(235, 183, 5, C - 183, '#2c1e14');
    rect(150, 160, 40, 16, '#202226'); // laptop
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(222, 176); ctx.lineTo(212, 150); ctx.lineTo(226, 136); ctx.stroke();
    ellipse(228, 136, 11, 6, '#333', 0.5);
  });
  cell(1, 0, () => { // kitchen: cabinets, tiled splashback, fridge
    wall('#dcd6c6', '#cbc4b2');
    for (let y = 118; y < 176; y += 11) rect(0, y, 180, 1, '#b4ad9b');
    for (let x = 0; x < 180; x += 11) rect(x, 118, 1, 58, '#b4ad9b');
    rect(8, 36, 166, 80, '#6e4e34');
    for (let x = 8; x < 174; x += 41.5) { rect(x + 2, 40, 37.5, 72, '#80603f'); rect(x + 33, 92, 3, 14, '#d8d0c0'); }
    rect(0, 176, 182, 10, '#34343a'); rect(0, 186, 182, C - 186, '#6e4e34');
    for (let x = 4; x < 180; x += 45) rect(x, 192, 41, C - 202, '#80603f');
    rect(186, 52, 62, C - 52, '#c2c7ce'); rect(186, 126, 62, 3, '#8e939b');
    rect(238, 70, 3, 40, '#7a7f87'); rect(238, 140, 3, 50, '#7a7f87');
    ellipse(40, 166, 14, 10, '#9aa0a8'); rect(32, 152, 16, 6, '#9aa0a8'); // kettle
    rect(120, 156, 16, 20, '#8a4a2a'); ellipse(128, 146, 14, 12, '#3f7a3a'); // herbs
  });
  cell(2, 0, () => { // bedroom: headboard, pictures, doorway
    wall('#6f908c', '#587672');
    rect(206, 58, 44, C - 58, '#2b2622'); rect(211, 63, 34, C - 63, '#0e0e12'); // doorway, dark hall
    frame(64, 74, 46, 36, '#d7b46a'); frame(124, 66, 52, 44, '#5a83b0');
    rect(46, 148, 150, 56, '#3d2a28');
    rect(40, 196, 162, C - 196, '#d6d0e2');
    ellipse(84, 196, 26, 10, '#efeaf5'); ellipse(158, 196, 26, 10, '#efeaf5');
    rect(8, 196, 30, C - 196, '#4b3427'); // nightstand
    rect(16, 186, 14, 10, '#333');
    ctx.fillStyle = '#e8d6b0'; ctx.beginPath(); ctx.moveTo(12, 186); ctx.lineTo(34, 186); ctx.lineTo(29, 166); ctx.lineTo(17, 166); ctx.fill();
  });
  cell(3, 0, () => { // living room: TV, shelf, clock
    wall('#4e4555', '#3b3442');
    rect(56, 108, 150, 88, '#09090c');
    rect(50, 206, 162, 40, '#251d20'); rect(56, 212, 70, 28, '#1a1416'); rect(136, 212, 70, 28, '#1a1416');
    rect(126, 196, 10, 10, '#09090c');
    rect(14, 92, 30, 4, '#2a2024'); rect(218, 92, 30, 4, '#2a2024');
    disc(26, 84, 7, '#c9a46a'); rect(226, 76, 8, 16, '#8a9ad0'); rect(236, 82, 7, 10, '#d08aa0');
    disc(131, 58, 16, '#d8d0c4'); ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(131, 58); ctx.lineTo(131, 47); ctx.moveTo(131, 58); ctx.lineTo(139, 62); ctx.stroke();
    rect(16, 150, 26, C - 150, '#2f5a36'); ellipse(29, 140, 20, 24, '#2f6a3a'); // tall plant
  });

  // --- row 1: what glows on each back wall
  rect(0, C, C * 4, C, '#000');
  cell(0, 1, () => { glowAt(228, 140, 26, 'rgba(255,220,160,1)'); glowAt(200, 180, 46, 'rgba(255,190,120,0.55)'); rect(152, 162, 36, 12, '#5a8cff'); });
  cell(1, 1, () => {
    const g = ctx.createLinearGradient(0, 116, 0, 176);
    g.addColorStop(0, 'rgba(255,214,150,0.95)'); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g; ctx.fillRect(10, 116, 162, 60);
  });
  cell(2, 1, () => { glowAt(23, 176, 30, 'rgba(255,200,130,1)'); });
  cell(3, 1, () => { // a frame of some late-night show
    const g = ctx.createLinearGradient(0, 112, 0, 192);
    g.addColorStop(0, '#2a3cff'); g.addColorStop(0.6, '#13c8ff'); g.addColorStop(1, '#0a2050');
    ctx.fillStyle = g; ctx.fillRect(60, 112, 142, 80);
    disc(150, 136, 14, '#ffe0a0'); rect(60, 168, 142, 24, '#0b3a60');
    ellipse(100, 160, 12, 22, '#08142a'); disc(100, 132, 9, '#08142a');
  });

  // --- row 2: mid-room cutouts on transparent ground
  cell(0, 2, () => { // sofa from behind, someone on it
    disc(128, 150, 15, '#16121a'); ellipse(128, 186, 32, 22, '#16121a');
    ctx.fillStyle = '#6e2a36'; ctx.beginPath(); ctx.roundRect(26, 172, 204, C - 172, 14); ctx.fill();
    for (let x = 34; x < 226; x += 64) { ctx.fillStyle = '#7e3442'; ctx.beginPath(); ctx.roundRect(x, 168, 60, 26, 10); ctx.fill(); }
    rect(26, 210, 204, 2, '#4e1c26');
  });
  cell(1, 2, () => { // pot plant and a floor lamp
    for (let k = 0; k < 14; k++) ellipse(42 + R(-22, 22), 160 + R(-48, 30), 9, 26, `hsl(${R(100, 140)},40%,${R(18, 30)}%)`, R(-0.8, 0.8));
    ctx.fillStyle = '#7a4024'; ctx.beginPath(); ctx.moveTo(22, 212); ctx.lineTo(62, 212); ctx.lineTo(56, C); ctx.lineTo(28, C); ctx.fill();
    rect(206, 96, 4, C - 100, '#222'); ellipse(208, C - 4, 18, 4, '#222');
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(190, 104); ctx.lineTo(226, 104); ctx.lineTo(218, 70); ctx.lineTo(198, 70); ctx.fill();
  });
  cell(2, 2, () => { // dining table, chairs, pendant
    rect(129, 0, 2, 72, '#222');
    ctx.fillStyle = '#c89a3a'; ctx.beginPath(); ctx.arc(130, 92, 22, Math.PI, 0); ctx.fill();
    for (const x of [42, 192]) { rect(x, 160, 24, 6, '#3a2618'); rect(x, 160, 4, C - 160, '#3a2618'); rect(x + 20, 160, 4, C - 160, '#3a2618'); rect(x, 206, 24, 5, '#3a2618'); }
    rect(64, 196, 128, 8, '#5a3a26'); rect(72, 204, 6, C - 204, '#47301f'); rect(178, 204, 6, C - 204, '#47301f');
    rect(100, 184, 12, 12, '#d8d8e0'); rect(144, 186, 18, 10, '#c05040');
  });
  cell(3, 2, () => { // someone standing, side on, phone in hand
    const s = '#121014';
    disc(160, 76, 13, s); rect(155, 86, 10, 8, s);
    ctx.fillStyle = s; ctx.beginPath(); ctx.roundRect(138, 92, 44, 84, 12); ctx.fill();
    ctx.beginPath(); ctx.roundRect(142, 168, 16, C - 168, 6); ctx.fill();
    ctx.beginPath(); ctx.roundRect(162, 168, 16, C - 168, 6); ctx.fill();
    ctx.save(); ctx.translate(176, 100); ctx.rotate(-0.9); ctx.beginPath(); ctx.roundRect(0, -5, 44, 11, 5); ctx.fill(); ctx.restore();
    rect(198, 66, 6, 10, '#8fd0ff');
    rect(40, 196, 40, 6, '#3a2a20'); rect(57, 202, 6, C - 202, '#3a2a20'); disc(60, 188, 8, '#c8b8a0');
  });

  return canvasTexture(c, { repeat: false, aniso });
}

// ----------------------------------------------------------------- shader
const VERT_HEAD = 'varying vec3 vWPos;\nvarying vec3 vWNrm;';
const VERT_MAIN = `
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWNrm = mat3(modelMatrix) * objectNormal;`;

const FRAG_HEAD = `
uniform sampler2D uRoomAtlas;
uniform sampler2D uWinLight;
uniform float uTime;
varying vec3 vWPos;
varying vec3 vWNrm;
float wiHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 wiAtlas(float row, float col, vec2 st, float lod) {
  st = clamp(st, 0.006, 0.994);
  return textureLod(uRoomAtlas, vec2((col + st.x) * 0.25, (2.0 - row + st.y) / 3.0), lod);
}
// Light from the room's lamp reaching point s, normal n: wrap diffuse over distance.
float wiLamp(vec3 s, vec3 n, vec3 lp) {
  vec3 L = lp - s; float d2 = dot(L, L);
  return (0.3 + 0.7 * max(dot(n, L * inversesqrt(d2)), 0.0)) * 1.1 / (1.0 + 0.25 * d2);
}`;

// Runs after the emissive map is read and before lighting, so it can replace the
// glass's albedo, roughness and emission. Glass rect and cell size match genFacade.
const FRAG_ROOM = `
{
  vec2 wiFw = fwidth(vMapUv);
  vec2 cu = vMapUv * 4.0;
  vec2 cell = floor(cu), l = cu - cell;
  vec2 g = (l - vec2(0.18, 0.2)) / vec2(0.64, 0.6);
  vec3 n = normalize(vWNrm);
  if (g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0 && abs(g.x - 0.5) > 0.012 && abs(n.y) < 0.5) {
    bool onX = abs(n.x) > abs(n.z);
    vec3 ex = onX ? vec3(0.0, 0.0, n.x > 0.0 ? -1.0 : 1.0) : vec3(n.z > 0.0 ? 1.0 : -1.0, 0.0, 0.0);
    vec3 ez = onX ? vec3(-sign(n.x), 0.0, 0.0) : vec3(0.0, 0.0, -sign(n.z));
    vec3 V = vWPos - cameraPosition;
    float camDist = length(V);
    V /= camDist;
    vec3 d = vec3(dot(V, ex), V.y, max(dot(V, ez), 1e-3));
    d.x = abs(d.x) < 1e-4 ? 1e-4 : d.x;
    d.y = abs(d.y) < 1e-4 ? 1e-4 : d.y;

    float h0 = wiHash(cell), h1 = wiHash(cell + 17.1), h2 = wiHash(cell + 31.7), h3 = wiHash(cell + 53.3);
    float rv = floor(h0 * 4.0);
    const float W = 3.0, H = 3.2;
    float D = 3.0 + 1.6 * h3;
    vec3 room = vec3(W, H, D);
    vec3 p = vec3(l.x * W, l.y * H, 0.0);
    vec3 tb = (step(0.0, d) * room - p) / d;
    float t = min(min(tb.x, tb.y), tb.z);
    vec3 s = p + d * t;
    float lod0 = log2(max(max(wiFw.x, wiFw.y) * 1024.0, 1e-4));

    vec4 wl = texelFetch(uWinLight, ivec2(int(mod(cell.x, 4.0)), 3 - int(mod(cell.y, 4.0))), 0);
    float lit = step(0.5, wl.a);
    vec3 Lc = wl.rgb * lit;
    float flick = 0.72 + 0.28 * sin(uTime * 9.0 + h1 * 40.0) * sin(uTime * 2.3 + h2 * 9.0);
    float tvOn = (rv > 2.5 && (lit > 0.5 || h2 > 0.45)) ? 1.0 : 0.0;
    vec3 tvCol = vec3(0.3, 0.55, 1.0) * flick * tvOn;
    vec3 tvP = vec3(W * 0.51, 1.3, D - 0.2);
    vec3 lp = vec3(W * (0.3 + 0.4 * h1), H - 0.3, D * (0.3 + 0.35 * h2));
    vec3 spill = vec3(0.012, 0.014, 0.024); // street glow through the glass

    vec3 alb, nrm, glow = vec3(0.0);
    vec3 q = min(s, room - s);
    float edge;
    if (t == tb.z) {
      vec2 st = s.xy / room.xy;
      float lod = lod0 + log2((camDist + t) / camDist);
      alb = wiAtlas(0.0, rv, st, lod).rgb;
      glow = wiAtlas(1.0, rv, st, lod).rgb * (rv > 2.5 ? 1.5 * flick * tvOn : 1.4 * lit);
      nrm = vec3(0.0, 0.0, -1.0);
      edge = min(q.x, q.y);
    } else if (t == tb.x) {
      alb = wiAtlas(0.0, rv, vec2(0.5, 0.985), 5.0).rgb * 0.9;
      if (s.y < 0.12) alb *= 0.45;
      // some rooms have a doorway on one side wall
      if (h1 > 0.6 && (d.x < 0.0) == (h2 > 0.5) && s.z > D * 0.45 && s.z < D * 0.45 + 0.9 && s.y < 2.1) alb = vec3(0.03);
      nrm = vec3(-sign(d.x), 0.0, 0.0);
      edge = min(q.y, q.z);
    } else if (d.y < 0.0) {
      vec3 fc = rv < 0.5 ? vec3(0.34, 0.22, 0.13) : rv < 1.5 ? vec3(0.5, 0.5, 0.48) : rv < 2.5 ? vec3(0.46, 0.42, 0.36) : vec3(0.27, 0.2, 0.15);
      float pk = floor(s.x * 5.0);
      fc *= 0.85 + 0.3 * wiHash(vec2(pk, floor(s.z * 0.8 + pk * 0.37)));
      if (fract(s.x * 5.0) < 0.05) fc *= 0.6;
      if (rv > 1.5 && abs(s.x - W * 0.5) < 0.9 && abs(s.z - D * 0.55) < 0.8) fc = rv < 2.5 ? vec3(0.55, 0.3, 0.32) : vec3(0.22, 0.28, 0.4);
      alb = fc;
      nrm = vec3(0.0, 1.0, 0.0);
      edge = min(q.x, q.z);
    } else {
      alb = vec3(0.6, 0.6, 0.58);
      nrm = vec3(0.0, -1.0, 0.0);
      edge = min(q.x, q.z);
      float fx = length(s.xz - lp.xz);
      if (fx < 0.2) glow = Lc * 1.4; else alb *= 1.0 + 0.6 * smoothstep(0.6, 0.2, fx);
    }
    float ao = mix(0.45, 1.0, smoothstep(0.0, 0.55, edge));
    vec3 tvL = tvCol * 0.8 / (1.0 + 0.5 * dot(s - tvP, s - tvP));
    vec3 rad = alb * (Lc * (wiLamp(s, nrm, lp) + 0.08) + tvL + spill) * ao + glow;

    // furniture or a person mid-room
    float cv = floor(wiHash(cell + 71.3) * 5.0);
    if (cv < 4.0) {
      float zc = D * (0.38 + 0.18 * h1);
      float tc = zc / d.z;
      vec3 cp = p + d * tc;
      vec2 st = vec2(cp.x / W + (h2 - 0.5) * 0.3, cp.y / H);
      if (tc < t && st.x > 0.0 && st.x < 1.0 && cp.y < H) {
        vec4 cc = wiAtlas(2.0, cv, st, lod0 + log2((camDist + tc) / camDist));
        if (cc.a > 0.5) {
          vec3 tvC = tvCol * 0.6 / (1.0 + 0.5 * dot(cp - tvP, cp - tvP));
          rad = cc.rgb * (Lc * (0.2 + 0.55 * wiLamp(cp, vec3(0.0, 0.0, -1.0), lp)) + tvC + spill);
        }
      }
    }

    // curtains or blinds on the glass, lit from behind
    vec3 back = Lc + tvCol * 0.25 + spill;
    if (h1 < 0.35) {
      float cw = 0.1 + 0.22 * h2;
      if (g.x < cw || g.x > 1.0 - cw * 0.8) {
        float fold = 0.6 + 0.4 * sin(g.x * 95.0 + h3 * 6.0);
        vec3 ccol = h3 < 0.5 ? vec3(0.9, 0.8, 0.62) : vec3(0.78, 0.32, 0.38);
        rad = ccol * fold * back * 0.5;
      }
    } else if (h1 < 0.55) {
      float bl = 0.25 + 0.55 * h2;
      float sl = fract(g.y * 26.0);
      if (g.y > 1.0 - bl && sl < 0.7) rad = vec3(0.82, 0.8, 0.74) * (0.45 + 0.55 * sl / 0.7) * back * 0.45;
      if (abs(g.y - (1.0 - bl)) < 0.015) rad = vec3(0.05);
    }

    // frost creeping in from the lower corners
    vec2 fg = vec2(min(g.x, 1.0 - g.x), g.y) * vec2(1.0, 1.7);
    float fr = smoothstep(0.38, 0.05, length(fg)) * (0.55 + 0.45 * wiHash(floor(g * vec2(80.0, 50.0)) + cell));
    float fres = pow(1.0 - d.z, 5.0);
    rad *= 0.6 * (1.0 - 0.6 * fr) * (1.0 - 0.7 * fres);

    totalEmissiveRadiance = rad * emissive;
    diffuseColor.rgb = mix(vec3(0.015, 0.018, 0.026), vec3(0.6, 0.65, 0.75), fr * 0.55);
    roughnessFactor = mix(0.05, 0.6, fr);
  }
}`;

// Patch a facade material. winLight holds each window's light colour (a = lit).
export function applyInteriorMapping(mat, winLight, atlas) {
  const uniforms = {
    uRoomAtlas: { value: atlas },
    uWinLight: { value: winLight },
    uTime: { value: 0 },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_HEAD)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n' + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_HEAD)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_ROOM);
  };
  mat.customProgramCacheKey = () => 'facade-interior-v1';
  mat.userData.uniforms = uniforms;
  return uniforms;
}

// The 4x4 window light table read by the shader, row 0 = top row of the facade tile.
export function winLightTexture(data) {
  const t = new THREE.DataTexture(data, 4, 4, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}
