/* ============================================================================
 * 3D 实体粒子玫瑰花束 + 致小霖同学金黄色行楷信件模块
 * ============================================================================ */
import { createSeededRng } from "./engine.js";

export const LETTER_PARAGRAPHS = [
  "小霖同学：",
  "又一年落幕，此时此刻坐在跨年夜的晚风里，我认认真真回头看了我们的这三年。",
  "这是我们在一起的第三年，漫长又珍贵的三年。这三年里，我们没有一帆风顺，反而反反复复分分合合，吵过、闹过、冷战过，也无数次差点走散。所有人或许都觉得，分开就是不爱了，可只有我自己知道，每一次分开之后的回头、每一次主动找你的人，都是我，因为我打心底承认，我离不开你。",
  "我比谁都清楚自己的不完美，我不想在你面前伪装懂事、假装优秀。我的性格从来都不够好，不是你满心期待、温柔乖巧的样子；我脾气很差，容易急躁、爱闹小情绪，常常让你心累；我花钱大手大脚，从来学不会节制；我管不住自己的嘴，一次次下定决心减肥，却始终没有真正坚持下来。我本来就是一个典型三分钟热度的人，很多事情我都很难长久坚持，很容易倦怠放弃，可唯独对你，从来不是一时兴起的新鲜感。别人的喜欢来得快去得也快，我爱你这件事，整整坚持了三年，没有厌倦，没有半途而废。我有太多太多的缺点，满身毛病，不够温柔，不够优秀，甚至很多时候连我自己都讨厌自己。",
  "可你不一样，你本身就是一个很好的人，温柔、包容、真诚。不管我多任性、多糟糕、多无理取闹，你从来没有真正苛责过我。你永远在包容我的坏脾气，在我自卑迷茫的时候耐心鼓励我，愿意包容我所有的不完美，更心甘情愿为我花钱、为我付出，把所有的温柔都偏向我。",
  "我们一次次分开，又一次次和好。每一次我主动回头，都不是一时冲动，是我清醒地知道，我舍不得，我放不下，我真的不能失去你。这三年来，我一直在很努力、很笨拙地变好，拼尽全力让你一次次重新喜欢上我。我没有敷衍，我只是太珍惜你，太珍惜我们这段跌跌撞撞的感情。",
  "我知道我有很多不足，也知道很多时候是我让你失望了，但我对你的喜欢、我的真心，从来没有掺过一丝假，半点水分都没有。我对你的爱，是贯穿这三年、从来没有变过的执念。",
  "今天是跨年夜，我们告别所有争吵、遗憾、分分合合的旧时光。我想借着新一年的开端，好好告诉你我的心里话：我不想再和你分开了，我想和你好好走下去，从青涩的现在，走到安稳的未来。",
  "我们之间，还有不到两百天就要高考了。这两百天里，我会收敛情绪、稳住心态，好好努力，不再任性内耗。我满心期待着高考结束的那一天，那是我们期待了很久很久的日子，是我们真正可以打破距离、好好奔现、光明正大陪伴在彼此身边的日子。",
  "我最大的心愿，不是考多耀眼的分数，不是有多完美的未来，而是我的未来里，永远有你。三年的分分合合磨不散我的爱意，反而让我更加确定，你是我认定一辈子的人。往后的岁岁年年，我想改掉我的坏脾气，改掉我的惰性，慢慢变成配得上你的女孩，好好爱你、珍惜你、偏爱你。",
  "新的一年，我不要遗憾，不要走散，不要反复内耗的分分合合，我只要你。愿我们年年有今日，岁岁有今朝，岁岁相伴，岁岁平安。",
  "时间过得真快呢，一转眼是第三天，初心不改，余生可期，我永远爱你。",
];

function alignUpToVector(dx, dy, dz, spin) {
  const len = Math.hypot(dx, dy, dz) || 1;
  const yx = dx / len, yy = dy / len, yz = dz / len;
  let rx = 0, ry = 1, rz = 0;
  if (Math.abs(yy) > 0.94) { rx = 1; ry = 0; rz = 0; }

  let xx = ry * yz - rz * yy;
  let xy = rz * yx - rx * yz;
  let xz = rx * yy - ry * yx;
  const xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;

  const zx = xy * yz - xz * yy;
  const zy = xz * yx - xx * yz;
  const zz = xx * yy - xy * yx;

  const cs = Math.cos(spin), sn = Math.sin(spin);
  const xrx = cs * xx + sn * zx, xry = cs * xy + sn * zy, xrz = cs * xz + sn * zz;
  const zrx = -sn * xx + cs * zx, zry = -sn * xy + cs * zy, zrz = -sn * xz + cs * zz;
  return [xrx, xry, xrz, yx, yy, yz, zrx, zry, zrz];
}

export function buildRoseBouquetScene(density = 1.0) {
  const rng = createSeededRng(5201314);
  const core = [];
  const glow = [];

  const pushCore = (x, y, z, r, g, b, sz, seed, mob, kind = 0.0) => {
    core.push(
      x, y, z,
      Math.max(0, Math.min(1, r)),
      Math.max(0, Math.min(1, g)),
      Math.max(0, Math.min(1, b)),
      sz, seed, mob, kind
    );
  };

  const pushGlow = (x, y, z, r, g, b, sz, seed, alpha, kind) => {
    glow.push(
      x, y, z,
      Math.max(0, Math.min(1, r)),
      Math.max(0, Math.min(1, g)),
      Math.max(0, Math.min(1, b)),
      sz, seed, alpha, kind
    );
  };

  const klLen = Math.hypot(0.38, 0.76, 0.52);
  const klx = 0.38 / klLen, kly = 0.76 / klLen, klz = 0.52 / klLen;

  const generateSingleRose = (cx, cy, cz, ax, ay, az, scale, warmth, isBorder, variety) => {
    const goldenAngle = 2.39996323;
    const rot = alignUpToVector(ax, ay, az, rng.uniform(0, Math.PI * 2));
    const nPetals = Math.round(28 * Math.min(1.0, 0.78 + 0.22 * density));
    const ptsPerPetal = Math.round(92 * density);

    let deepCore, heartCol, midCol, rimCol;
    if (variety === 0) {
      deepCore = [0.46, 0.03, 0.07];
      heartCol = [0.86, 0.08 + 0.04 * warmth, 0.14 + 0.03 * warmth];
      midCol = [0.97, 0.25 + 0.08 * warmth, 0.33 + 0.05 * warmth];
      rimCol = [1.0, 0.70 + 0.06 * (1 - warmth), 0.76 + 0.04 * (1 - warmth)];
    } else if (variety === 1) {
      deepCore = [0.62, 0.08, 0.13];
      heartCol = [0.95, 0.26 + 0.07 * warmth, 0.32 + 0.05 * (1 - warmth)];
      midCol = [1.0, 0.56 + 0.08 * (1 - warmth), 0.62 + 0.06 * (1 - warmth)];
      rimCol = [1.0, 0.88, 0.90];
    } else {
      deepCore = [0.66, 0.16, 0.24];
      heartCol = [0.96, 0.48 + 0.06 * warmth, 0.56 + 0.05 * (1 - warmth)];
      midCol = [1.0, 0.76 + 0.05 * (1 - warmth), 0.80 + 0.04 * (1 - warmth)];
      rimCol = [1.0, 0.94, 0.95];
    }

    for (let k = 0; k < nPetals; k++) {
      const t = k / Math.max(1, nPetals - 1);
      const nPts = Math.floor(ptsPerPetal * (0.72 + 0.56 * t));
      const phiCenter = k * goldenAngle + rng.normal(0, 0.032);
      const petalLen = (0.086 + 0.112 * Math.pow(t, 0.72)) * scale;
      const rBase = (0.005 + 0.050 * Math.pow(t, 1.10)) * scale;
      const yBase = (0.016 - 0.040 * Math.pow(t, 1.12)) * scale;
      const baseTilt = 0.14 + 0.98 * Math.pow(t, 0.85);

      for (let i = 0; i < nPts; i++) {
        const v = 1.0 - Math.pow(rng.next(), 1.24);
        const u = rng.uniform(-1, 1);
        const wEnv = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + 0.88 * v))), 0.42)
          * (0.40 + 0.72 * Math.pow(v, 0.40));
        const halfSpan = (1.92 - 0.78 * Math.pow(t, 0.76)) * wEnv;
        const phi = phiCenter + u * halfSpan;

        const cupArch = -0.34 * (1.0 - 0.62 * t) * Math.sin(Math.PI * v);
        const lipFlare = (0.12 + 0.50 * Math.pow(t, 1.18)) * Math.pow(Math.max(0, v - 0.54) / 0.46, 1.50);
        const heartCurl = 0.20 * Math.pow(t, 1.05) * Math.pow(Math.max(0, v - 0.58) / 0.42, 1.40) * Math.cos(u * 2.3);
        const elev = Math.min(1.50, Math.max(0.04, baseTilt + cupArch + lipFlare + heartCurl));

        const sDist = v * petalLen;
        const cupDepth = 0.020 * scale * (1 - u * u) * Math.sin(Math.PI * v);
        const ruffle = 0.007 * scale * Math.pow(t, 0.82) * Math.pow(v, 1.55) * Math.sin(u * 4.8 + k * 0.7);

        let rad = Math.max(0.0025 * scale, rBase + sDist * Math.sin(elev) - cupDepth * Math.cos(elev) + ruffle);
        let yLoc = yBase + sDist * Math.cos(elev) + cupDepth * Math.sin(elev);

        const thick = (0.0017 + 0.0026 * Math.pow(v, 1.6) + 0.0018 * t) * scale;
        const cphi = Math.cos(phi), sphi = Math.sin(phi);
        const lx = rad * cphi + rng.normal(0, thick);
        const ly = yLoc + rng.normal(0, thick);
        const lz = rad * sphi + rng.normal(0, thick);

        const px = rot[0] * lx + rot[3] * ly + rot[6] * lz + cx;
        const py = rot[1] * lx + rot[4] * ly + rot[7] * lz + cy;
        const pz = rot[2] * lx + rot[5] * ly + rot[8] * lz + cz;

        const nlx = cphi * Math.cos(elev);
        const nly = -Math.sin(elev) * 0.35 + 0.75 * v;
        const nlz = sphi * Math.cos(elev);
        let nx = rot[0] * nlx + rot[3] * nly + rot[6] * nlz;
        let ny = rot[1] * nlx + rot[4] * nly + rot[7] * nlz;
        let nz = rot[2] * nlx + rot[5] * nly + rot[8] * nlz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const ndotl = Math.max(-0.35, Math.min(1, nx * klx + ny * kly + nz * klz));
        const diff3d = 0.68 + 0.38 * (0.5 + 0.5 * ndotl);

        const bCore = Math.min(1, Math.max(0, (t - 0.10) * 2.15 + 0.24 * v));
        const bMid = Math.min(1, Math.max(0, (t - 0.36) * 1.80 + 0.28 * Math.pow(v, 1.35)));
        const pLip = Math.pow(Math.min(1, Math.max(0, (v - 0.74) / 0.26)), 1.85) * (0.38 + 0.62 * t) * (1 - 0.32 * u * u);
        const outerRim = Math.min(0.88, Math.max(0, 0.10 * Math.pow(t, 1.5) + 0.78 * pLip));

        let r = (1 - bCore) * deepCore[0] + bCore * heartCol[0];
        let g = (1 - bCore) * deepCore[1] + bCore * heartCol[1];
        let b = (1 - bCore) * deepCore[2] + bCore * heartCol[2];

        r = (1 - bMid) * r + bMid * midCol[0];
        g = (1 - bMid) * g + bMid * midCol[1];
        b = (1 - bMid) * b + bMid * midCol[2];

        r = (1 - outerRim) * r + outerRim * rimCol[0];
        g = (1 - outerRim) * g + outerRim * rimCol[1];
        b = (1 - outerRim) * b + outerRim * rimCol[2];

        const ao = (0.28 + 0.74 * Math.pow(v, 0.85)) * (0.68 + 0.32 * Math.pow(t, 0.50));
        const edgeHi = 1.0 + 0.28 * Math.pow(Math.min(1, Math.max(0, (v - 0.84) / 0.16)), 1.5) * (1 - 0.35 * u * u);
        const jit = rng.uniform(0.96, 1.04);
        const shade = ao * diff3d * edgeHi * jit;

        const sz = rng.uniform(2.7, 3.85) * (v > 0.88 ? 0.88 : 1.0);
        const mob = (0.05 + 0.14 * v + 0.34 * Math.pow(t, 1.3) * Math.pow(v, 1.25)) * (isBorder ? 1.15 : 1.0);
        pushCore(px, py, pz, r * shade, g * shade, b * shade, sz, rng.next(), mob, 0.0);
      }
    }
  };

  // 1. 52 朵玫瑰花冠
  const waistY = -0.32;
  const domeY = -0.02;
  const specs = [
    [0.06, 0.55, 0.69, 1.24, 0.55, true, 0],
    [0.26, 2.15, 0.65, 1.15, 0.42, false, 1],
    [0.28, 4.10, 0.65, 1.16, 0.62, false, 0],
    [0.30, 5.75, 0.64, 1.12, 0.48, true, 2],
  ];
  const tiers = [
    [7, 0.22, 0.52, 0.63, 1.00, 1.22, false, [0, 1, 0, 2, 1, 0, 1]],
    [11, 0.45, 0.82, 0.64, 0.98, 1.20, false, [1, 0, 2, 0, 1, 0, 1, 2, 0, 1, 0]],
    [14, 0.15, 1.10, 0.64, 0.95, 1.16, true, [0, 1, 0, 2, 1, 0, 0, 1, 2, 0, 1, 0, 1, 2]],
    [16, 0.34, 1.35, 0.62, 0.92, 1.14, true, [1, 0, 1, 2, 0, 1, 0, 2, 1, 0, 1, 0, 2, 0, 1, 0]],
  ];
  for (const [cnt, off, tilt0, rad0, sc0, sc1, border, vars] of tiers) {
    for (let i = 0; i < cnt; i++) {
      const az = i * ((Math.PI * 2) / cnt) + off + rng.normal(0, 0.065);
      const tilt = tilt0 + rng.normal(0, 0.055);
      const rad = rad0 + rng.uniform(-0.03, 0.035);
      specs.push([tilt, az, rad, rng.uniform(sc0, sc1), rng.uniform(0.16, 0.88), border, vars[i % vars.length]]);
    }
  }
  for (const [tilt, az, rad, sc, warm, border, v] of specs) {
    const cx = rad * Math.sin(tilt) * Math.cos(az) * 1.04;
    const cy = domeY + rad * Math.cos(tilt) * 1.04;
    const cz = rad * Math.sin(tilt) * Math.sin(az) * 1.04;
    generateSingleRose(cx, cy, cz, cx, cy - waistY, cz, sc, warm, border, v);
  }

  // 深酒红花心衬底
  const nInner = Math.round(9500 * density);
  for (let i = 0; i < nInner; i++) {
    let ux = rng.normal(), uy = rng.normal(), uz = rng.normal();
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy = Math.abs(uy / ul) * 0.90 + 0.04; uz /= ul;
    const rr = rng.uniform(0.28, 0.56);
    const px = ux * rr, py = domeY + uy * rr, pz = uz * rr;
    const hm = Math.min(1, Math.max(0, (py - 0.02) / 0.55));
    pushCore(
      px, py, pz,
      (1 - hm) * 0.42 + hm * 0.74,
      (1 - hm) * 0.06 + hm * 0.18,
      (1 - hm) * 0.11 + hm * 0.25,
      rng.uniform(3.4, 4.8), rng.next(), 0.08, 0.0
    );
  }

  // 2. 44 枝满天星珍珠小花
  for (let i = 0; i < 44; i++) {
    const az = i * ((Math.PI * 2) / 44) + rng.uniform(-0.12, 0.12);
    const tilt = (i % 3 === 0) ? rng.uniform(0.35, 0.95) : rng.uniform(1.02, 1.48);
    const rTip = (i % 3 === 0) ? rng.uniform(0.73, 0.81) : rng.uniform(0.70, 0.80);
    const dx = Math.sin(tilt) * Math.cos(az), dy = Math.cos(tilt), dz = Math.sin(tilt) * Math.sin(az);
    const tx = dx * rTip, ty = domeY + dy * rTip, tz = dz * rTip;
    const nFl = 5 + Math.floor(rng.next() * 3);
    for (let f = 0; f < nFl; f++) {
      const fx = tx + rng.normal(0, 0.030), fy = ty + rng.normal(0, 0.030), fz = tz + rng.normal(0, 0.030);
      const nf = Math.round(24 * density);
      for (let j = 0; j < nf; j++) {
        let ux = rng.normal(), uy = rng.normal(), uz = rng.normal();
        const ul = Math.hypot(ux, uy, uz) || 1;
        const rr = 0.003 + 0.0065 * Math.pow(rng.next(), 0.55);
        const mix = rng.uniform(0.15, 0.60);
        pushCore(
          fx + (ux / ul) * rr, fy + (uy / ul) * rr, fz + (uz / ul) * rr,
          1.0, (1 - mix) * 0.98 + mix * 0.90, (1 - mix) * 0.94 + mix * 0.72,
          rng.uniform(1.8, 2.6), rng.next(), 0.25, 0.0
        );
      }
      pushGlow(fx, fy, fz, 1.0, 0.90, 0.72, rng.uniform(5.0, 8.5), rng.next(), rng.uniform(0.05, 0.11), 0.0);
    }
  }

  // 3. 鼠尾草叶环
  const nLeaves = 34;
  const ptsLeaf = Math.round(260 * density);
  for (let i = 0; i < nLeaves; i++) {
    const az = i * ((Math.PI * 2) / nLeaves) + rng.normal(0, 0.07);
    const tier = i % 3;
    const rStart = 0.22 + 0.07 * tier;
    const leafLen = rng.uniform(0.36, 0.52) * (i % 6 === 0 ? 1.12 : 0.96);
    const yStart = -0.25 + 0.045 * tier + 0.035 * Math.sin(az * 3 + 0.8) + 0.025 * Math.cos(az * 5);
    const cupUp = rng.uniform(0.11, 0.20);
    const ca = Math.cos(az), sa = Math.sin(az);
    for (let j = 0; j < ptsLeaf; j++) {
      const v = Math.pow(rng.next(), 0.84);
      const u = rng.uniform(-1, 1);
      const lw = 0.15 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + 0.86 * v))), 0.56);
      const r = rStart + v * leafLen;
      const wOff = u * lw;
      const sp = 0.0055 + 0.0075 * Math.pow(v, 1.5);
      const px = r * ca - wOff * sa + rng.normal(0, sp);
      const py = yStart + cupUp * Math.pow(v, 0.85) - 0.05 * Math.pow(v, 2.4) + 0.022 * (1 - u * u) + rng.normal(0, sp);
      const pz = r * sa + wOff * ca + rng.normal(0, sp);
      const vein = Math.exp(-u * u * 18.0) * 0.24;
      const eu = Math.pow(Math.abs(u), 1.2) * 0.45;
      let cr = ((1 - v) * 0.52 + v * 0.69) * (1 - eu) + eu * 0.84;
      let cg = ((1 - v) * 0.59 + v * 0.75) * (1 - eu) + eu * 0.86;
      let cb = ((1 - v) * 0.42 + v * 0.57) * (1 - eu) + eu * 0.74;
      const sh = (0.82 + 0.26 * v) * Math.min(1, Math.max(0.72, 1.06 - 0.22 * Math.pow(v, 2.2))) * rng.uniform(0.92, 1.06);
      pushCore(px, py, pz, cr * sh + vein * 0.84, cg * sh + vein * 0.86, cb * sh + vein * 0.74, rng.uniform(2.2, 3.2), rng.next(), 0.14 + 0.45 * v, 0.0);
    }
  }

  // 4. 白色丝带蝴蝶结
  const bowYaw = -0.32;
  const cb = Math.cos(bowYaw), sb = Math.sin(bowYaw);
  const rotBow = (x, y, z) => [x * cb + z * sb, y, -x * sb + z * cb];
  const nBand = Math.round(2800 * density);
  for (let i = 0; i < nBand; i++) {
    const th = rng.uniform(0, Math.PI * 2);
    const yh = rng.uniform(-0.42, -0.30);
    const rb = 0.102 * (1 + 0.12 * Math.pow((yh + 0.36) / 0.06, 2)) + rng.normal(0, 0.006);
    const sh = rng.uniform(0.90, 1.0);
    pushCore(rb * Math.cos(th), yh, rb * Math.sin(th), 0.99 * sh, 0.99 * sh, sh, rng.uniform(2.0, 3.0), rng.next(), 0.16, 0.0);
  }
  const loops = [[-1, 0.37, 0.04, 0.02, 1900], [1, 0.29, 0.03, 0.02, 1600], [-1, 0.28, -0.02, 0.07, 1350], [1, 0.22, -0.01, -0.04, 1150]];
  for (const [side, len, tiltY, flareZ, cnt] of loops) {
    const nl = Math.round(cnt * density);
    for (let i = 0; i < nl; i++) {
      const s = rng.next(), w = rng.uniform(-1, 1), ang = s * Math.PI;
      const reach = Math.pow(Math.sin(ang), 0.72);
      const hw = (0.014 + 0.048 * reach) * (1 + 0.16 * Math.sin(s * 10));
      const sp = 0.006 + 0.010 * reach;
      const [px, py, pz] = rotBow(
        side * len * reach + rng.normal(0, sp),
        -0.355 + tiltY * reach + 0.038 * Math.sin(ang) * Math.cos((s - 0.5) * 2.2) + w * hw * 0.68 + rng.normal(0, sp),
        0.105 + 0.055 * reach + flareZ * reach + w * hw * 0.42 + 0.028 * Math.sin(2 * ang) + rng.normal(0, sp)
      );
      const sh = 0.88 + 0.12 * Math.abs(w);
      pushCore(px, py, pz, 0.96 * sh, 0.97 * sh, 0.99 * sh, rng.uniform(1.8, 2.7), rng.next(), 0.24 + 0.60 * reach, 0.0);
    }
  }
  for (const [side, xSp, yDrop, zOff] of [[-1, 0.36, 0.09, 0.08], [1, 0.23, 0.12, 0.10]]) {
    const nt = Math.round(1300 * density);
    for (let i = 0; i < nt; i++) {
      const v = rng.next(), w = rng.uniform(-1, 1), rw = 0.014 + 0.028 * v;
      const sp = 0.005 + 0.012 * Math.pow(v, 1.8);
      const [px, py, pz] = rotBow(
        side * (0.02 + xSp * Math.pow(v, 0.84)) + w * rw * 0.40 + rng.normal(0, sp),
        -0.365 - yDrop * Math.pow(v, 1.15) + 0.024 * Math.sin(v * 6.5 + side) + rng.normal(0, sp),
        zOff + 0.05 * Math.sin(v * 4.2) + w * rw * 0.70 + rng.normal(0, sp)
      );
      const sh = Math.max(0.48, 1.0 - 0.38 * Math.pow(v, 1.6));
      pushCore(px, py, pz, 0.99 * sh, 0.99 * sh, sh, rng.uniform(1.6, 2.4), rng.next(), 0.28 + 0.72 * v, 0.0);
    }
  }

  // 5. 绯红褶皱花茎底座
  const nStem = Math.round(12500 * density);
  for (let i = 0; i < nStem; i++) {
    const t = Math.pow(rng.next(), 0.90);
    const th = rng.uniform(0, Math.PI * 2);
    const twist = th + 0.42 * t;
    const pleats = 1.0 + 0.16 * Math.sin(twist * 12) + 0.08 * Math.cos(twist * 7);
    const shell = Math.pow(rng.next(), 0.36);
    const r = (0.078 + 0.205 * Math.pow(t, 1.24)) * pleats * (0.30 + 0.70 * shell);
    const y = -0.40 - 0.48 * t + 0.016 * Math.sin(twist * 12) * t;
    const sp = 0.006 + 0.012 * Math.pow(t, 1.9);
    const ridge = Math.pow(Math.max(0, 0.5 + 0.5 * Math.sin(twist * 12)), 2.4);
    const cr = ((1 - shell) * 0.52 + shell * 0.86) * (1 - 0.42 * ridge) + 0.42 * ridge * 0.98;
    const cg = ((1 - shell) * 0.06 + shell * 0.17) * (1 - 0.42 * ridge) + 0.42 * ridge * 0.56;
    const cb2 = ((1 - shell) * 0.12 + shell * 0.24) * (1 - 0.42 * ridge) + 0.42 * ridge * 0.60;
    const sh = (1.08 - 0.26 * t) * rng.uniform(0.88, 1.10);
    pushCore(
      r * Math.cos(th) + rng.normal(0, sp), y + rng.normal(0, sp), r * Math.sin(th) + rng.normal(0, sp),
      cr * sh, cg * sh, cb2 * sh, rng.uniform(2.0, 3.0), rng.next(), 0.16 + 0.70 * Math.pow(t, 1.4), 0.0
    );
  }

  // 6. 圣诞树同款暖金小串灯 + 4条金色星尘流 + 飘落星雪 + 十字星芒 + 内部暖光
  for (let i = 0; i < 360; i++) {
    const u = i / 360;
    const tilt = 0.24 + 1.24 * Math.pow(u, 0.82) + rng.normal(0, 0.04);
    const az = u * 7.5 * Math.PI * 2 + rng.normal(0, 0.14);
    const rad = (0.715 + 0.055 * Math.sin(u * 19)) * (tilt < 1.32 ? 1.03 : 0.96);
    const px = rad * Math.sin(tilt) * Math.cos(az);
    const py = domeY + rad * Math.cos(tilt);
    const pz = rad * Math.sin(tilt) * Math.sin(az);
    const rc = rng.next();
    const col = rc < 0.62 ? [1.0, 0.88, 0.56] : (rc < 0.86 ? [1.0, 0.94, 0.78] : [1.0, 0.74, 0.68]);
    const sd = rng.next();
    pushCore(px, py, pz, col[0], col[1], col[2], rng.uniform(3.0, 4.2), sd, 0.15, 1.0);
    pushGlow(px, py, pz, col[0], col[1], col[2], rng.uniform(14, 22), sd, rng.uniform(0.30, 0.48), 1.0);
    pushGlow(px, py, pz, col[0], col[1], col[2], rng.uniform(6, 9.5), sd, rng.uniform(0.45, 0.68), 1.0);
  }

  // 4 条盘旋上升的香槟金色星尘流
  const perStream = Math.round(1800 * density);
  for (let c = 0; c < 4; c++) {
    for (let i = 0; i < perStream; i++) {
      const f = Math.pow(rng.next(), 1.4);
      const sd = ((c / 4.0 - f * 0.13) % 1.0 + 1.0) % 1.0;
      const sp = 0.003 + 0.011 * f;
      pushGlow(
        rng.normal(0, sp), rng.normal(0, sp), rng.normal(0, sp),
        1.0, 0.96 * (1 - f) + 0.78 * f, 0.82 * (1 - f) + 0.44 * f,
        1.4 + 3.5 * Math.pow(1 - f, 2), sd, 0.16 + 0.78 * Math.pow(1 - f, 1.5), 2.0
      );
    }
  }

  // 盒内飘落星雪
  const nSnow = Math.round(2400 * density);
  for (let i = 0; i < nSnow; i++) {
    const big = rng.next() < 0.14;
    const isGold = rng.next() < 0.28;
    pushGlow(
      rng.uniform(-0.86, 0.86), rng.uniform(-0.96, 0.96), rng.uniform(-0.86, 0.86),
      isGold ? 1.0 : 0.96, isGold ? 0.90 : 0.94, isGold ? 0.68 : 0.98,
      big ? rng.uniform(3.4, 4.6) : rng.uniform(1.7, 2.9),
      rng.next(), rng.uniform(0.28, 0.66), 3.0
    );
  }

  // 260 颗钻石十字星芒闪点
  for (let i = 0; i < 260; i++) {
    let px, py, pz;
    if (i < 210) {
      const tilt = rng.uniform(0.12, 1.44), az = rng.uniform(0, Math.PI * 2), rad = rng.uniform(0.70, 0.81);
      px = rad * Math.sin(tilt) * Math.cos(az);
      py = domeY + rad * Math.cos(tilt);
      pz = rad * Math.sin(tilt) * Math.sin(az);
    } else {
      px = rng.uniform(-0.34, 0.34); py = rng.uniform(-0.44, -0.30); pz = rng.uniform(0.08, 0.22);
    }
    pushGlow(px, py, pz, 1.0, 0.96, 0.84, rng.uniform(14, 24), rng.next(), rng.uniform(0.55, 0.92), 4.0);
  }

  // 花束内部暖金色柔光
  const nWarm = Math.round(2200 * density);
  for (let i = 0; i < nWarm; i++) {
    let ux = rng.normal(), uy = rng.normal(), uz = rng.normal();
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy = Math.abs(uy / ul) * 0.92 - 0.12; uz /= ul;
    const rr = rng.uniform(0.32, 0.68);
    pushGlow(ux * rr, domeY + uy * rr, uz * rr, 1.0, 0.72, 0.45, 17.0, rng.next(), 0.015, 0.0);
  }

  return {
    core: new Float32Array(core),
    lit: new Float32Array(0),
    glow: new Float32Array(glow),
    spiralMode: 0.0,
  };
}
