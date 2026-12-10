// 도감 그림(SVG) 만들기: node img/make.js
const fs = require('fs'), path = require('path');
const C = { ink: '#1f2733', hi: '#3d5a80', ok: '#2f8f73', no: '#d14b5a', soft: '#e8eef6', line: '#c9d3e0', sky: '#cfe0f0', cor: '#e07a5f', mute: '#8592a3', mint: '#d5efe6', pink: '#f8dde0', peach: '#fbe3d9' };
const MK = { mute: C.mute, hi: C.hi, ok: C.ok, no: C.no, cor: C.cor };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 15}" fill="${o.c || C.ink}" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''} dominant-baseline="central">${o.raw ? s : esc(s)}</text>`;
const Rc = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 6}" fill="${o.f || '#fff'}" stroke="${o.s || C.line}" stroke-width="${o.sw ?? 2}"/>`;
const B = (x, y, w, h, s, o = {}) => Rc(x, y, w, h, o) + T(x + w / 2, y + h / 2, s, { c: o.tc, b: o.b, fs: o.fs });
const Ln = (x1, y1, x2, y2, o = {}) => { const k = o.k || 'mute'; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.col || MK[k]}" stroke-width="${o.w || 2}"${o.d ? ' stroke-dasharray="6 5"' : ''}${o.ar ? ` marker-end="url(#a-${k})"` : ''}/>`; };
const Pa = (d, o = {}) => { const k = o.k || 'mute'; return `<path d="${d}" fill="none" stroke="${MK[k]}" stroke-width="${o.w || 2}"${o.ar ? ` marker-end="url(#a-${k})"` : ''}/>`; };
const Ci = (x, y, r, s, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || '#fff'}" stroke="${o.s || C.hi}" stroke-width="${o.sw || 2}"/>` + (s !== '' ? T(x, y, s, { fs: o.fs || 15, b: o.b, c: o.tc }) : '');
const row = (x, y, vals, o = {}) => { const w = o.w || 40, h = o.h || 34; return vals.map((v, i) => B(x + i * w, y, w, h, v, { f: (o.f && o.f(i, v)) || '#fff', r: 0, fs: o.fs, b: o.b && o.b(i, v) })).join(''); };
const lab = (x, y, s, o = {}) => Rc(x - (o.w || 26) / 2, y - 11, o.w || 26, 22, { s: 'none', r: 4 }) + T(x, y, s, { fs: o.fs || 14, b: 1, c: o.c || C.ink });
const badge = (x, y, s, f = C.cor) => `<circle cx="${x}" cy="${y}" r="12" fill="${f}"/>` + T(x, y, s, { fs: 13, b: 1, c: '#fff' });
const svg = (name, w, h, body) => {
  const mk = Object.entries(MK).map(([k, c]) => `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('');
  fs.writeFileSync(path.join(__dirname, name + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"><defs>${mk}</defs><rect width="${w}" height="${h}" rx="14" fill="#fff"/>${body}</svg>`);
};
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ': ' + JSON.stringify(a)); };
const sum = a => a.reduce((x, y) => x + y, 0);

// 족보 빈도
const J = [['편집거리 표', 5], ['허프만 코드·총 비트', 5], ['0-1 배낭 표', 4], ['루저 트리 배열', 4], ['MST로 TSP 경로', 4], ['플로이드 표', 3], ['동전 코드', 3], ['성질 다른 것 고르기', 3], ['퀵정렬 과정', 1], ['Selection 빈칸', 1]];
svg('jokbo', 600, J.length * 38 + 56, T(300, 24, '기출에 나온 횟수 (23년 ~ 25년, 시험 5번)', { b: 1, fs: 16 }) + J.map(([s, n], i) => { const y = 48 + i * 38; return T(180, y + 14, s, { a: 'end' }) + Rc(190, y, n * 70, 28, { f: n >= 4 ? C.hi : n == 3 ? C.sky : C.soft, s: 'none', r: 5 }) + T(190 + n * 70 + 12, y + 14, n + '번', { a: 'start', b: 1 }); }).join(''));

// 분할정복 흐름 (합병정렬)
{
  const L = [['입력', [[330, [80, 40, 50, 10]]], 0], ['분할', [[230, [80, 40]], [430, [50, 10]]], 0], ['더 못 나눔', [[180, [80]], [260, [40]], [400, [50]], [480, [10]]], 0], ['정복 (합병)', [[230, [40, 80]], [430, [10, 50]]], 1], ['취합 끝', [[330, [10, 40, 50, 80]]], 1]];
  const Y = r => 24 + r * 64; let b = '';
  L.forEach(([s, gs, m], r) => { b += T(24, Y(r) + 17, s, { a: 'start', b: 1, c: m ? C.ok : C.hi }); gs.forEach(([c, v]) => b += row(c - v.length * 22, Y(r), v, { w: 44, f: () => m ? C.mint : C.soft })); });
  [[330, 230, 0], [330, 430, 0], [230, 180, 1], [230, 260, 1], [430, 400, 1], [430, 480, 1]].forEach(([p, c, r]) => b += Ln(p, Y(r) + 34, c, Y(r + 1) - 2, { ar: 1 }));
  [[180, 230], [260, 230], [400, 430], [480, 430]].forEach(([c, p]) => b += Ln(c, Y(2) + 34, p, Y(3) - 2, { ar: 1, k: 'ok' }));
  [230, 430].forEach(c => b += Ln(c, Y(3) + 34, 330, Y(4) - 2, { ar: 1, k: 'ok' }));
  svg('dc', 560, 340, b);
}

// 퀵 partition
{
  const R = [['① i는 피벗 이상, j는 피벗 이하에서 멈춤 → 둘을 바꿈', [50, 30, 80, 20, 90, 10, 60, 40], 2, 7], ['② 또 멈추면 또 바꿈', [50, 30, 40, 20, 90, 10, 60, 80], 4, 5], ['③ i와 j가 엇갈리면 → 피벗과 a[j]를 바꿈', [50, 30, 40, 20, 10, 90, 60, 80], 5, 4], ['④ 끝! 피벗 50의 왼쪽은 작은 값, 오른쪽은 큰 값', [10, 30, 40, 20, 50, 90, 60, 80], -1, -1]];
  let b = ''; const x0 = 60, w = 52;
  R.forEach(([t, v, i, j], r) => {
    const y = 44 + r * 92; b += T(x0, y - 18, t, { a: 'start', b: 1, fs: 14 });
    b += row(x0, y, v, { w, f: k => r == 3 ? (k < 4 ? C.mint : k == 4 ? C.peach : C.pink) : k == 0 ? C.peach : k == i ? C.sky : k == j ? C.pink : '#fff' });
    if (i >= 0) { b += T(x0 + i * w + w / 2, y + 48, 'i', { b: 1, c: C.hi, fs: 17 }) + T(x0 + j * w + w / 2, y + 48, 'j', { b: 1, c: C.no, fs: 17 }); }
    else b += T(x0 + 2 * w, y + 48, '작은 쪽', { c: C.ok, b: 1 }) + T(x0 + 4.5 * w, y + 48, '피벗', { c: C.cor, b: 1 }) + T(x0 + 6.5 * w, y + 48, '큰 쪽', { c: C.no, b: 1 });
  });
  svg('quick', 600, 390, b);
}

// Selection(k번째)
svg('select', 600, 250,
  B(40, 30, 240, 46, 'Small: 피벗보다 작은 값 S개', { f: C.mint }) + B(290, 30, 60, 46, 'p', { f: C.peach, b: 1 }) + B(360, 30, 200, 46, 'Large: 큰 값', { f: C.pink }) +
  [[30, 'k ≤ S', 'Small 안에서', 'k번째 찾기'], [215, 'k = S + 1', '피벗 p가', '바로 답!'], [400, 'k > S + 1', 'Large 안에서', '(k − S − 1)번째']].map(([x, a, b2, c], i) => Rc(x, 120, 170, 106, { f: i == 2 ? C.peach : '#fff', s: i == 2 ? C.cor : C.line }) + T(x + 85, 146, a, { b: 1, c: C.hi, fs: 17 }) + T(x + 85, 176, b2) + T(x + 85, 202, c, { b: i == 2 })).join('') +
  Ln(160, 78, 115, 118, { ar: 1 }) + Ln(320, 78, 300, 118, { ar: 1 }) + Ln(460, 78, 485, 118, { ar: 1, k: 'cor' }));

// 최근접 점의 쌍
{
  const P = [[60, 80], [110, 200], [150, 120], [200, 240], [230, 60], [250, 170], [320, 150], [350, 60], [400, 230], [460, 120], [500, 200], [520, 70]];
  let b = `<rect x="207" y="20" width="156" height="250" fill="${C.peach}" opacity=".6"/>` + Ln(285, 20, 285, 270, { d: 1 });
  b += Ln(110, 200, 200, 240, { k: 'hi', w: 3 }) + Ln(460, 120, 520, 70, { k: 'hi', w: 3 }) + Ln(250, 170, 320, 150, { k: 'cor', w: 4 });
  b += P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.ink}"/>`).join('');
  b += Ln(285, 34, 209, 34, { ar: 1, k: 'cor' }) + Ln(285, 34, 361, 34, { ar: 1, k: 'cor' }) + T(247, 48, 'd', { b: 1, c: C.cor }) + T(323, 48, 'd', { b: 1, c: C.cor });
  b += T(150, 262, '왼쪽 최소', { c: C.hi, b: 1 }) + T(490, 40, '오른쪽 최소 = d', { c: C.hi, b: 1 }) + T(285, 292, '가운데 띠(폭 2d) 안에서 더 가까운 쌍이 나올 수 있음!', { c: C.cor, b: 1 });
  svg('closest', 570, 310, b);
}

// 그리디 동전 실패
{
  const coin = (x, y, v, f) => Ci(x, y, v >= 100 ? 26 : 20, v, { f, s: C.mute, b: 1, fs: v >= 100 ? 15 : 13 });
  let b = T(300, 26, '200원 거슬러 주기 (동전: 500, 160, 100, 50, 10원)', { b: 1, fs: 16 });
  b += T(24, 90, '그리디', { a: 'start', b: 1, c: C.no }) + coin(140, 90, 160, C.peach) + [0, 1, 2, 3].map(i => coin(200 + i * 46, 90, 10, C.soft)).join('') + T(400, 90, '→ 5개 (최적 아님)', { a: 'start', b: 1, c: C.no });
  b += T(24, 170, '정답', { a: 'start', b: 1, c: C.ok }) + coin(140, 170, 100, C.mint) + coin(200, 170, 100, C.mint) + T(400, 170, '→ 2개', { a: 'start', b: 1, c: C.ok });
  b += T(300, 218, '큰 동전부터 고르다 보니 160원에 걸려서 손해', { c: C.mute });
  svg('coin', 600, 240, b);
}

// 그래프 (크러스컬, 프림)
{
  const V = { A: [90, 80], B: [280, 50], C: [470, 90], D: [150, 220], E: [380, 220] };
  const Ed = [['A', 'B', 4], ['A', 'D', 2], ['B', 'D', 5], ['B', 'C', 6], ['B', 'E', 3], ['C', 'E', 1], ['D', 'E', 7]];
  const draw = (mst, vb, cap) => {
    let b = '';
    Ed.forEach(([u, v]) => b += Ln(...V[u], ...V[v], (u + v) in mst ? { k: 'hi', w: 5 } : { d: 1 }));
    Ed.forEach(([u, v, w]) => { const [x1, y1] = V[u], [x2, y2] = V[v], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, k = u + v; b += lab(mx, my, w, { c: k in mst ? C.hi : C.mute }); if (mst[k]) b += badge(mx + 14, my + 22, mst[k]); });
    Object.entries(V).forEach(([n, [x, y]]) => { b += Ci(x, y, 20, n, { f: C.soft, b: 1 }); if (vb[n]) b += badge(x + 20, y - 20, vb[n]); });
    return b + T(280, 272, cap, { fs: 14, b: 1 });
  };
  const par = {}; Object.keys(V).forEach(v => par[v] = v); const f = v => par[v] == v ? v : f(par[v]); const got = [];
  [...Ed].sort((a, b) => a[2] - b[2]).forEach(([u, v]) => { if (f(u) != f(v)) { par[f(u)] = f(v); got.push(u + v); } });
  eq(got, ['CE', 'AD', 'BE', 'AB'], 'kruskal');
  svg('kruskal', 560, 290, draw({ CE: 1, AD: 2, BE: 3, AB: 4 }, {}, '가벼운 간선부터 ① → ② → ③ → ④ (사이클을 만드는 5, 6, 7은 버림)'));
  svg('prim', 560, 290, draw({ CE: 0, AD: 0, BE: 0, AB: 0 }, { A: 1, D: 2, B: 3, E: 4, C: 5 }, 'A에서 시작 → 붙어 있는 가장 가벼운 간선으로 한 점씩: A, D, B, E, C'));
}

// 다익스트라 vs 프림
svg('dij', 600, 230,
  T(150, 26, '다익스트라: 새 거리 = D[vmin] + w', { b: 1, c: C.hi }) + Ln(50, 120, 160, 120, { d: 1, k: 'hi', w: 3 }) + Ln(160, 120, 250, 120, { k: 'cor', w: 3 }) + Ci(50, 120, 20, 's', { f: C.soft, b: 1 }) + Ci(160, 120, 24, 'vmin', { f: C.sky, fs: 12, b: 1 }) + Ci(250, 120, 20, 'x', { b: 1 }) + T(105, 96, 'D[vmin]', { c: C.hi, b: 1 }) + T(205, 96, 'w', { c: C.cor, b: 1 }) + T(150, 184, '출발점부터 쌓인 거리 + 간선', { c: C.mute }) +
  Ln(300, 20, 300, 210, { d: 1 }) +
  T(450, 26, '프림: 새 거리 = w', { b: 1, c: C.ok }) + `<ellipse cx="400" cy="120" rx="68" ry="50" fill="${C.mint}" stroke="${C.ok}" stroke-width="2"/>` + T(372, 120, '트리 T', { b: 1, c: C.ok }) + Ln(440, 120, 545, 120, { k: 'cor', w: 3 }) + Ci(440, 120, 24, 'vmin', { f: C.sky, fs: 12, b: 1 }) + Ci(545, 120, 20, 'x', { b: 1 }) + T(492, 96, 'w', { c: C.cor, b: 1 }) + T(450, 184, '트리에서 간선 하나 무게만', { c: C.mute }));

// 부분 배낭
{
  const I = [['백금', 10, 60, C.peach], ['금', 15, 75, C.sky], ['은', 25, 10, C.mint], ['주석', 50, 5, C.soft]];
  let b = T(300, 22, '① 1그램당 가치가 큰 순서로 줄 세우기', { b: 1 });
  I.forEach(([n, g, v, f], i) => { const x = 24 + i * 140; b += Rc(x, 40, 128, 74, { f }) + T(x + 64, 58, n, { b: 1 }) + T(x + 64, 80, `${g}g · ${v}만 원`, { fs: 13 }) + T(x + 64, 100, `1g당 ${+(v / g).toFixed(1)}만`, { fs: 13, c: C.hi, b: 1 }); });
  b += T(300, 142, '② 40g 배낭에 앞에서부터 담고, 마지막은 남은 만큼만 잘라서', { b: 1 });
  const x0 = 60, u = 12; let x = x0;
  [['백금 10g', 10, C.peach], ['금 15g', 15, C.sky], ['은 15g (25g 중)', 15, C.mint]].forEach(([s, g, f]) => { b += B(x, 162, g * u, 44, s, { f, r: 0, fs: 13 }); x += g * u; });
  b += Rc(x0, 162, 40 * u, 44, { f: 'none', s: C.ink, r: 4 }) + [0, 10, 25, 40].map(g => T(x0 + g * u, 222, g + 'g', { fs: 12, c: C.mute })).join('');
  b += T(300, 250, '60 + 75 + 6 = 141만 원', { b: 1, c: C.cor, fs: 17 });
  svg('frac', 600, 270, b);
}

// 허프만
{
  let b = '';
  const N = { r: [300, 50, '930'], m: [420, 130, '480'], t: [330, 210, '210'] }, Lf = { A: [180, 130, 450, '0'], C: [510, 210, 270, '11'], T: [260, 290, 90, '100'], G: [400, 290, 120, '101'] };
  const E = [['r', 'A', 0], ['r', 'm', 1], ['m', 't', 0], ['m', 'C', 1], ['t', 'T', 0], ['t', 'G', 1]];
  const P = k => N[k] || Lf[k];
  E.forEach(([a, c, bit]) => { const [x1, y1] = P(a), [x2, y2] = P(c); b += Ln(x1, y1, x2, y2, { k: 'hi', w: 2.5 }) + lab((x1 + x2) / 2 + (bit ? 10 : -10), (y1 + y2) / 2 - 4, bit, { c: bit ? C.cor : C.hi, w: 20 }); });
  Object.values(N).forEach(([x, y, s]) => b += Ci(x, y, 24, s, { f: C.soft, fs: 13, b: 1 }));
  Object.entries(Lf).forEach(([n, [x, y, f, code]]) => b += B(x - 40, y - 17, 80, 34, `${n} ${f}`, { f: C.mint, b: 1 }) + T(x, y + 32, '코드 ' + code, { b: 1, c: C.cor }));
  b += T(300, 352, '빈도가 가장 작은 2개씩 묶기: T+G = 210 → 210+C = 480 → A+480 = 930', { fs: 14 });
  svg('huff', 600, 372, b);
}

// Gantt 공통
const gantt = (name, M, maxT, u, cap) => {
  const x0 = 60; let b = '';
  const cols = [C.sky, C.mint, C.peach, C.pink, C.soft];
  M.forEach((jobs, m) => { const y = 20 + m * 44; b += T(x0 - 10, y + 17, 'M' + (m + 1), { a: 'end', b: 1 }) + Rc(x0, y, maxT * u, 34, { f: '#fafbfd', r: 4, sw: 1 }); jobs.forEach(([n, s, e], k) => b += B(x0 + s * u, y, (e - s) * u, 34, n, { f: cols[(m + k) % 5], r: 4, fs: 13, b: 1 })); });
  const ay = 20 + M.length * 44 + 4;
  for (let t = 0; t <= maxT; t++) b += T(x0 + t * u, ay + 8, t, { fs: 12, c: C.mute });
  b += T(x0 - 40, ay + 38, cap, { a: 'start', fs: 14, b: 1 });
  svg(name, x0 + maxT * u + 30, ay + 58, b);
};
{
  const jobs = [['t1', 7, 8], ['t2', 3, 7], ['t3', 1, 5], ['t4', 5, 9], ['t5', 0, 2], ['t6', 6, 8], ['t7', 1, 6]].sort((a, b) => a[1] - b[1]);
  const M = [];
  jobs.forEach(j => { const m = M.findIndex(q => q[q.length - 1][2] <= j[1]); if (m < 0) M.push([j]); else M[m].push(j); });
  eq(M.length, 3, 'jobs');
  gantt('jobs', M, 9, 54, '시작 시간 순서로, 비어 있는 기계에 넣기. 없으면 새 기계 → 3대');
}
{
  const t = [5, 2, 4, 3, 4, 7, 9, 2, 4, 1], end = [0, 0, 0, 0], M = [[], [], [], []];
  t.forEach((d, i) => { let m = 0; end.forEach((e, k) => { if (e < end[m]) m = k; }); M[m].push(['t' + (i + 1), end[m], end[m] + d]); end[m] += d; });
  eq(Math.max(...end), 13, 'ajob');
  gantt('ajob', M, 13, 38, '들어온 순서대로, 지금 가장 빨리 끝나는 기계에 넣기 → 끝나는 시간 13');
}

// 편집거리
{
  const S = 'strong', Tt = 'stone', m = S.length, n = Tt.length, E = [];
  for (let i = 0; i <= m; i++) { E.push([]); for (let j = 0; j <= n; j++) E[i][j] = !i ? j : !j ? i : Math.min(E[i][j - 1] + 1, E[i - 1][j] + 1, E[i - 1][j - 1] + (S[i - 1] == Tt[j - 1] ? 0 : 1)); }
  eq(E[m][n], 2, 'edit');
  const x0 = 30, y0 = 50, w = 40; let b = T(24, 22, 'strong → stone  (행 = S, 열 = T)', { a: 'start', b: 1 });
  b += row(x0 + w, y0, ['ε', ...Tt], { w, f: () => C.soft, b: () => 1 });
  for (let i = 0; i <= m; i++) b += B(x0, y0 + (i + 1) * w, w, w, i ? S[i - 1] : 'ε', { f: C.soft, r: 0, b: 1 }) + row(x0 + w, y0 + (i + 1) * w, E[i], { w, h: w, f: j => i == m && j == n ? C.peach : !i || !j ? C.sky : '#fff', b: j => i == m && j == n });
  const mx = 350, my = 60, s = 70;
  b += B(mx, my, s, s, '대각', { f: C.soft }) + B(mx + s + 20, my, s, s, '위', { f: C.soft }) + B(mx, my + s + 20, s, s, '왼쪽', { f: C.soft }) + B(mx + s + 20, my + s + 20, s, s, '이 칸', { f: C.peach, b: 1 });
  b += Ln(mx + s, my + s, mx + s + 18, my + s + 18, { ar: 1, k: 'hi' }) + Ln(mx + s + 20 + s / 2, my + s, mx + s + 20 + s / 2, my + s + 18, { ar: 1, k: 'hi' }) + Ln(mx + s, my + s + 20 + s / 2, mx + s + 18, my + s + 20 + s / 2, { ar: 1, k: 'hi' });
  [['위에서 오면 +1 (삭제)'], ['왼쪽에서 오면 +1 (삽입)'], ['대각선: 글자 같으면 +0,'], ['다르면 +1']].forEach(([t], i) => b += T(mx, my + 2 * s + 48 + i * 24, t, { a: 'start', fs: 14 }));
  b += T(mx, my + 2 * s + 150, '셋 중 가장 작은 값을 적기', { a: 'start', fs: 15, b: 1, c: C.cor });
  svg('edit', 600, y0 + (m + 2) * w + 20, b);
}

// 0-1 배낭
{
  const It = [[5, 10], [4, 40], [6, 30], [3, 50]], Cc = 10, K = [Array(Cc + 1).fill(0)];
  It.forEach(([wi, vi], i) => { K.push([]); for (let w = 0; w <= Cc; w++) K[i + 1][w] = wi > w ? K[i][w] : Math.max(K[i][w], K[i][w - wi] + vi); });
  eq([K[4][10], K[3][10], K[3][7]], [90, 70, 40], 'knap');
  const x0 = 120, y0 = 50, w = 38, h = 32; let b = T(24, 22, '행 = 물건 (무게, 가치),  열 = 배낭 용량 w  (C = 10)', { a: 'start', b: 1 });
  b += row(x0, y0, [...Array(Cc + 1).keys()].map(v => 'w' + v), { w, h, f: () => C.soft, fs: 12 });
  K.forEach((r, i) => { b += T(x0 - 8, y0 + (i + 1) * h + h / 2, i ? `${i}: (${It[i - 1]})` : '0', { a: 'end', fs: 13, b: 1 }) + row(x0, y0 + (i + 1) * h, r, { w, h, fs: 13, f: j => i == 4 && j == 10 ? C.peach : i == 3 && (j == 10 || j == 7) ? C.sky : '#fff', b: j => i == 4 && j == 10 }); });
  const cx = j => x0 + j * w + w / 2, cy = i => y0 + (i + 1) * h + h / 2;
  b += T(24, y0 + 6 * h + 26, 'K[4,10] = max( 위 칸 70 ,  K[3, 10−3] 40 + 가치 50 ) = 90', { a: 'start', b: 1, c: C.cor });
  b += T(24, y0 + 6 * h + 52, '물건이 w보다 무거우면 그냥 위 칸을 내려씀', { a: 'start', fs: 14, c: C.mute });
  svg('knap', 560, y0 + 6 * h + 72, b);
}

// 플로이드
{
  let b = T(170, 24, '바로 가기 vs k를 거쳐 가기', { b: 1 });
  b += Ln(80, 170, 258, 170, { d: 1, ar: 1 }) + Ln(72, 152, 156, 86, { k: 'hi', w: 3, ar: 1 }) + Ln(184, 86, 266, 152, { k: 'hi', w: 3, ar: 1 });
  b += Ci(60, 170, 20, 'i', { f: C.soft, b: 1 }) + Ci(170, 70, 20, 'k', { f: C.peach, b: 1 }) + Ci(280, 170, 20, 'j', { f: C.soft, b: 1 });
  b += T(170, 192, 'D[i][j]', { c: C.mute, b: 1 }) + T(84, 106, 'D[i][k]', { c: C.hi, b: 1 }) + T(256, 106, 'D[k][j]', { c: C.hi, b: 1 }) + T(170, 226, '둘 중 짧은 것을 적기', { b: 1, c: C.cor });
  b += Ln(330, 20, 330, 240, { d: 1 }) + T(462, 24, 'A² 를 구할 때 (k = 2)', { b: 1 });
  const gx = 385, gy = 46, s = 52;
  for (let i = 1; i <= 3; i++) { b += T(gx - 14, gy + (i - .5) * s, i, { b: 1, fs: 13 }); for (let j = 1; j <= 3; j++) { const fix = i == 2 || j == 2, z = i == j; b += B(gx + (j - 1) * s, gy + (i - 1) * s, s, s, z ? '0' : fix ? '그대로' : '계산', { r: 0, f: fix ? C.soft : C.mint, fs: 13, b: !fix && !z }); } }
  b += T(gx + 1.5 * s, gy + 3 * s + 24, 'k행과 k열은 안 바뀜', { b: 1, c: C.cor });
  svg('floyd', 560, 250, b);
}

// 연속 행렬 곱셈
{
  const d = [10, 20, 5, 15, 30], n = 4, Cm = [...Array(n + 1)].map(() => Array(n + 1).fill(0));
  for (let L = 1; L < n; L++) for (let i = 1; i + L <= n; i++) { const j = i + L; Cm[i][j] = Infinity; for (let k = i; k < j; k++) Cm[i][j] = Math.min(Cm[i][j], Cm[i][k] + Cm[k + 1][j] + d[i - 1] * d[k] * d[j]); }
  eq(Cm[1][4], 4750, 'chain');
  let b = d.slice(1).map((v, i) => B(30 + i * 140, 30, 120, 44, `A${i + 1}  ${d[i]}×${v}`, { f: i < 2 ? C.sky : C.mint, b: 1 })).join('');
  b += T(300, 112, '(A1 · A2) (A3 · A4) 순서가 가장 적게 곱함', { b: 1, fs: 17, c: C.hi });
  b += T(300, 148, 'A1·A2 = 10×20×5 = 1,000    A3·A4 = 5×15×30 = 2,250', { fs: 14 });
  b += T(300, 172, '마지막 (10×5)·(5×30) = 10×5×30 = 1,500  →  합계 4,750', { fs: 14, b: 1, c: C.cor });
  b += Rc(30, 196, 540, 44, { f: C.soft, s: 'none' }) + T(300, 218, 'C[i,j] = min ( C[i,k] + C[k+1,j] + d(i−1) × d(k) × d(j) )', { b: 1, fs: 15 });
  svg('chain', 600, 256, b);
}

// 막대 자르기
{
  const p = [0, 1, 5, 8, 9], W = [[4], [1, 3], [2, 2], [1, 1, 2], [1, 1, 1, 1]], u = 60, x0 = 40;
  let b = T(x0, 22, '길이 4 막대  (가격 예: 1칸 1, 2칸 5, 3칸 8, 4칸 9)', { a: 'start', b: 1 });
  W.forEach((cut, r) => { const y = 44 + r * 42, best = r == 2; let x = x0; cut.forEach(c => { b += B(x, y, c * u - 4, 30, c + '칸', { f: best ? C.peach : C.soft, fs: 13 }); x += c * u; }); b += T(x0 + 4 * u + 20, y + 15, cut.map(c => p[c]).join(' + ') + ' = ' + sum(cut.map(c => p[c])) + (best ? '  ← 최고' : ''), { a: 'start', b: best, c: best ? C.cor : C.ink }); });
  b += T(x0, 44 + 5 * 42 + 14, 'R(j) = max ( 첫 조각 k의 가격 + R(j − k) ),  k = 1 … j', { a: 'start', b: 1, c: C.hi });
  svg('rod', 560, 44 + 5 * 42 + 40, b);
}

// DP 동전
{
  const dd = [16, 10, 5, 1], n = 20, Cc = [0];
  for (let j = 1; j <= n; j++) Cc[j] = Math.min(...dd.filter(x => x <= j).map(x => Cc[j - x] + 1));
  eq(Cc[20], 2, 'coindp');
  const x0 = 18, w = 26; let b = T(x0, 22, 'C[j] = j원을 만드는 최소 동전 수 (동전 16, 10, 5, 1원)', { a: 'start', b: 1 });
  b += Cc.map((_, j) => T(x0 + j * w + w / 2, 50, j, { fs: 11, c: C.mute })).join('') + row(x0, 62, Cc, { w, h: 30, fs: 13, f: j => j == 20 ? C.peach : j == 10 ? C.sky : '#fff', b: j => j == 20 });
  b += Pa(`M${x0 + 10.5 * w},96 Q${x0 + 15.5 * w},140 ${x0 + 20.5 * w},98`, { ar: 1, k: 'cor', w: 2.5 }) + T(x0 + 15.5 * w, 132, '10원 동전 1개 더', { b: 1, c: C.cor, fs: 13 });
  b += T(x0, 168, 'C[20] = C[10] + 1 = 2개   ·   그리디는 16 + 1 + 1 + 1 + 1 = 5개', { a: 'start', b: 1 });
  svg('coindp', 580, 190, b);
}

// 근사비율 수직선
svg('ratio', 600, 160, Ln(40, 80, 560, 80, { w: 3 }) + [[130, 'M', '간접 최적해', C.ok], [230, 'OPT', '최적해 (모름)', C.hi], [380, '근사해', '우리가 구한 답', C.cor], [470, '2M', 'M의 2배', C.mute]].map(([x, a, s, c]) => `<circle cx="${x}" cy="80" r="8" fill="${c}"/>` + T(x, 52, a, { b: 1, c, fs: 16 }) + T(x, 106, s, { fs: 13 })).join('') + T(300, 140, 'M < 최적해 ≤ 근사해 ≤ 2M  →  근사해 ÷ 최적해 ≤ 2', { b: 1, c: C.cor }));

// TSP
{
  const P = { A: [70, 160], B: [180, 60], C: [240, 135], D: [400, 90], E: [400, 250] }, mst = [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']], tour = ['A', 'B', 'C', 'D', 'E', 'A'];
  let b = mst.map(([u, v]) => Ln(...P[u], ...P[v], { w: 8, col: C.line })).join('');
  for (let i = 0; i < 5; i++) { const [x1, y1] = P[tour[i]], [x2, y2] = P[tour[i + 1]], L = Math.hypot(x2 - x1, y2 - y1), r = 24 / L; b += Ln(x1 + (x2 - x1) * r, y1 + (y2 - y1) * r, x2 - (x2 - x1) * r, y2 - (y2 - y1) * r, { k: 'cor', w: 2.5, ar: 1 }) + badge((x1 + x2) / 2, (y1 + y2) / 2, i + 1, C.hi); }
  Object.entries(P).forEach(([n, [x, y]]) => b += Ci(x, y, 20, n, { f: C.soft, b: 1 }));
  b += `<rect x="452" y="40" width="26" height="8" fill="${C.line}"/>` + T(486, 44, 'MST 간선', { a: 'start', fs: 13 }) + Ln(452, 70, 476, 70, { k: 'cor', ar: 1 }) + T(486, 70, '근사 경로', { a: 'start', fs: 13 });
  b += T(30, 300, 'MST 따라 돌기: A B A C D C E C A', { a: 'start', fs: 15 }) + T(30, 326, '처음 나온 점만 남기기: A B C D E A', { a: 'start', b: 1, c: C.cor, fs: 15 });
  svg('tsp', 600, 346, b);
}

// 정점 커버 (극대매칭)
{
  const P = { 1: [200, 60], 2: [80, 170], 3: [200, 250], 4: [340, 150], 5: [470, 90], 6: [510, 240] }, E = [[1, 2], [1, 3], [1, 4], [2, 3], [4, 5], [5, 6]], M = [];
  const cov = new Set(); E.forEach(([u, v]) => { if (!cov.has(u) && !cov.has(v)) { cov.add(u); cov.add(v); M.push(u + '-' + v); } });
  eq(M, ['1-2', '4-5'], 'vc');
  let b = E.map(([u, v]) => Ln(...P[u], ...P[v], M.includes(u + '-' + v) ? { k: 'cor', w: 6 } : { w: 2 })).join('');
  Object.entries(P).forEach(([n, [x, y]]) => b += Ci(x, y, 20, n, { f: cov.has(+n) ? C.peach : '#fff', s: cov.has(+n) ? C.cor : C.mute, b: 1 }));
  b += T(300, 300, '굵은 선 = 매칭 간선 2개  →  양 끝점 4개가 커버 (최적은 3개)', { b: 1 }) + T(300, 326, '최적해도 매칭 간선마다 점을 1개 이상 골라야 함 → 근사비율 2', { fs: 14, c: C.mute });
  svg('vc', 600, 346, b);
}

// 통 채우기
{
  const it = [7, 5, 6, 4, 2, 3, 7, 5], Cp = 10;
  const run = mode => {
    const bins = []; let last = -1;
    it.forEach(x => {
      let k = -1;
      if (mode == 'NF') { if (last >= 0 && sum(bins[last]) + x <= Cp) k = last; }
      else bins.forEach((bn, i) => { const s = sum(bn); if (s + x > Cp) return; if (k < 0 || (mode == 'BF' && s > sum(bins[k])) || (mode == 'WF' && s < sum(bins[k]))) k = i; });
      if (k < 0) { bins.push([]); k = bins.length - 1; }
      bins[k].push(x); last = k;
    });
    return bins;
  };
  const R = [['FF', '최초 적합: 앞에서부터 처음 들어가는 통'], ['NF', '다음 적합: 직전 통만 봄'], ['BF', '최선 적합: 들어가는 통 중 가장 꽉 찬 통'], ['WF', '최악 적합: 들어가는 통 중 가장 빈 통']].map(([m, s]) => [s, run(m)]);
  eq(R.map(r => r[1].length), [5, 6, 5, 5], 'bin');
  const cols = { 7: C.sky, 5: C.mint, 6: C.peach, 4: C.pink, 2: C.soft, 3: '#e6dcf2' }, u = 11;
  let b = T(300, 20, `물건 ${it.join(', ')}  ·  통 크기 10`, { b: 1 });
  R.forEach(([s, bins], q) => { const ox = 20 + (q % 2) * 290, oy = 44 + Math.floor(q / 2) * 190; b += T(ox, oy + 8, s, { a: 'start', b: 1, fs: 13 }); bins.forEach((bn, i) => { const x = ox + 10 + i * 40, base = oy + 30 + Cp * u; let y = base; bn.forEach(v => { y -= v * u; b += B(x, y, 32, v * u, v, { f: cols[v], r: 2, fs: 12, sw: 1.5 }); }); b += Rc(x, oy + 30, 32, Cp * u, { f: 'none', s: C.ink, r: 3 }); }); b += T(ox + 10 + bins.length * 40 + 4, oy + 30 + Cp * u / 2, bins.length + '통', { a: 'start', b: 1, c: bins.length > 5 ? C.no : C.hi, fs: 17 }); });
  svg('bin', 600, 44 + 2 * 190 + 4, b);
}

// 클러스터링
{
  const P = [[60, 60], [90, 110], [130, 70], [110, 230], [160, 260], [200, 200], [300, 90], [330, 140], [380, 60], [430, 250], [480, 210], [500, 270], [520, 140], [260, 260]], k = 3, Cn = [0];
  const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  while (Cn.length < k) { let far = 0, fd = -1; P.forEach((_, i) => { const d = Math.min(...Cn.map(c => dist(i, c))); if (d > fd) { fd = d; far = i; } }); Cn.push(far); }
  const cols = [C.sky, C.mint, C.peach], own = P.map((_, i) => { let m = 0; Cn.forEach((c, j) => { if (dist(i, c) < dist(i, Cn[m])) m = j; }); return m; });
  let b = '';
  P.forEach(([x, y], i) => { if (!Cn.includes(i)) b += Ln(x, y, ...P[Cn[own[i]]], { w: 1, col: C.line }); });
  b += Ln(...P[Cn[0]], ...P[Cn[1]], { d: 1, k: 'cor', w: 2.5 });
  P.forEach(([x, y], i) => { const c = Cn.indexOf(i); b += c >= 0 ? Ci(x, y, 16, c + 1, { f: C.cor, s: C.cor, tc: '#fff', b: 1 }) : `<circle cx="${x}" cy="${y}" r="8" fill="${cols[own[i]]}" stroke="${C.mute}" stroke-width="1.5"/>`; });
  b += T(290, 310, '① 아무 점이나 첫 센터 → ② 센터들과 가장 멀리 있는 점을 다음 센터로 → 반복', { fs: 14, b: 1 });
  svg('cluster', 580, 330, b);
}

// 정렬 비교표
{
  const R = [['선택', 'n²', 'n²', 'n²', 'O(1)', 'X'], ['삽입', 'n', 'n²', 'n²', 'O(1)', 'O'], ['쉘', 'nlogn', '?', 'n¹·⁵', 'O(1)', 'X'], ['힙', 'nlogn', 'nlogn', 'nlogn', 'O(1)', 'X'], ['합병', 'nlogn', 'nlogn', 'nlogn', 'n', 'O'], ['퀵', 'nlogn', 'nlogn', 'n²', 'O(1)*', 'X'], ['Tim Sort', 'n', 'nlogn', 'nlogn', 'n', 'O']];
  const col = v => ({ n: C.mint, nlogn: C.sky, 'n²': C.pink, 'n¹·⁵': C.peach, '?': C.soft, 'O(1)': C.mint, 'O(1)*': C.mint, O: C.mint, X: C.pink })[v] || C.peach;
  const x0 = 20, w = 92, h = 36; let b = row(x0, 14, ['', '최선', '평균', '최악', '추가 공간', '안정'], { w, h, f: () => C.soft, b: () => 1 });
  R.forEach((r, i) => b += row(x0, 14 + (i + 1) * h, r, { w, h, f: (j, v) => j ? col(v) : C.soft, b: j => !j }));
  b += T(x0, 14 + 8 * h + 18, '* 퀵은 순환 호출 공간까지 치면 O(logn)   ·   이중 피벗 퀵 = 퀵과 같음', { a: 'start', fs: 13, c: C.mute });
  svg('sortcmp', 600, 14 + 8 * h + 40, b);
}

// 선택·삽입
{
  const x0 = 60, w = 54; let b = T(24, 24, '선택 정렬: 남은 것 중 최솟값을 골라 a[i]와 교환', { a: 'start', b: 1 });
  b += row(x0, 64, [10, 20, 50, 40, 30], { w, f: i => i < 2 ? C.mint : i == 2 ? C.sky : i == 4 ? C.pink : '#fff' }) + Pa(`M${x0 + 4.5 * w},62 Q${x0 + 3.5 * w},22 ${x0 + 2.5 * w},60`, { ar: 1, k: 'cor', w: 2.5 }) + T(x0 + 2.5 * w, 116, 'a[i]', { c: C.hi, b: 1 }) + T(x0 + 4.5 * w, 116, 'min', { c: C.no, b: 1 }) + T(x0 + w, 116, '정렬됨', { c: C.ok, b: 1 });
  b += T(24, 160, '삽입 정렬: 현재 원소를 왼쪽 이웃과 비교하며 한 칸씩 swap', { a: 'start', b: 1 });
  b += row(x0, 182, [20, 40, 50, 30, 10], { w, f: i => i < 3 ? C.mint : i == 3 ? C.sky : '#fff' });
  b += Pa(`M${x0 + 3.5 * w},218 Q${x0 + 3 * w},244 ${x0 + 2.55 * w},220`, { ar: 1, k: 'hi' }) + Pa(`M${x0 + 2.45 * w},220 Q${x0 + 2 * w},244 ${x0 + 1.55 * w},220`, { ar: 1, k: 'hi' }) + T(x0 + 1.2 * w, 256, '20보다 크니까 멈춤', { c: C.hi, fs: 13 });
  b += T(x0 + 5 * w + 16, 199, '30이 50, 40을 지나 20 뒤로', { a: 'start', fs: 13 });
  svg('selins', 600, 276, b);
}

// 쉘 정렬
{
  const a = [65, 95, 90, 80, 55, 70, 35, 50, 10, 25, 40, 30], r = a.slice(), h = 4;
  for (let i = h; i < r.length; i++) for (let j = i; j >= h && r[j] < r[j - h]; j -= h) [r[j], r[j - h]] = [r[j - h], r[j]];
  eq(r, [10, 25, 35, 30, 55, 70, 40, 50, 65, 95, 90, 80], 'shell');
  const cols = [C.sky, C.mint, C.peach, C.pink], x0 = 44, w = 43; let b = T(24, 22, '4-정렬: 4칸 간격으로 같은 색끼리 묶어서 각각 삽입 정렬', { a: 'start', b: 1 });
  b += a.map((_, i) => T(x0 + i * w + w / 2, 50, i, { fs: 11, c: C.mute })).join('') + T(x0 - 8, 79, '전', { a: 'end', b: 1 }) + row(x0, 62, a, { w, f: i => cols[i % 4] });
  b += T(x0 - 8, 149, '후', { a: 'end', b: 1 }) + row(x0, 132, r, { w, f: i => cols[i % 4] });
  b += T(24, 196, '작은 수(10, 25, 35)는 앞으로, 큰 수(95, 90, 80)는 뒤로', { a: 'start', fs: 14 }) + T(24, 222, '다음은 h = 4 / 3 = 1 → 보통 삽입 정렬로 마무리', { a: 'start', fs: 14, b: 1, c: C.hi });
  svg('shell', 600, 242, b);
}

// 힙
{
  const a = [null, 90, 60, 80, 50, 30, 70, 10, 20, 40];
  for (let i = 2; i < a.length; i++) if (a[i] > a[i >> 1]) throw new Error('heap');
  const pos = { 1: [290, 46], 2: [170, 116], 3: [410, 116], 4: [110, 186], 5: [230, 186], 6: [350, 186], 7: [470, 186], 8: [80, 256], 9: [140, 256] };
  let b = '';
  for (let i = 2; i <= 9; i++) b += Ln(...pos[i >> 1], ...pos[i], { k: 'hi' });
  for (let i = 1; i <= 9; i++) { const [x, y] = pos[i]; b += Ci(x, y, 22, a[i], { f: i == 1 ? C.peach : C.soft, b: 1 }) + T(x + 30, y - 18, i, { fs: 12, c: C.mute }); }
  const x0 = 70, w = 46;
  b += row(x0, 300, ['안 씀', ...a.slice(1)], { w, f: i => !i ? '#eeeeee' : i == 1 ? C.peach : C.soft, fs: 12 }) + a.map((_, i) => T(x0 + i * w + w / 2, 346, `a[${i}]`, { fs: 11, c: C.mute })).join('');
  b += T(300, 376, 'a[p]의 자식 = a[2p], a[2p+1]  ·  루트(최댓값)를 맨 끝과 바꾸고 downheap', { b: 1, fs: 14 });
  svg('heap', 600, 396, b);
}

// 반복 합병
{
  const v = [80, 40, 50, 10, 70, 20, 30, 60], rows = [[...v]];
  for (let s = 1; s < 8; s *= 2) { const c = rows[rows.length - 1].slice(); for (let lo = 0; lo < 8; lo += 2 * s) c.splice(lo, 2 * s, ...c.slice(lo, lo + 2 * s).sort((x, y) => x - y)); rows.push(c); }
  const x0 = 120, w = 50; let b = '';
  rows.forEach((r, k) => { const sz = 2 ** k, y = 20 + k * 62; b += T(x0 - 14, y + 17, ['처음', '2개씩 합병', '4개씩 합병', '8개씩 합병'][k], { a: 'end', b: 1, c: k ? C.ok : C.hi }); r.forEach((val, i) => b += B(x0 + i * w + Math.floor(i / sz) * 8, y, w, 34, val, { r: 0, f: k == 3 ? C.mint : Math.floor(i / sz) % 2 ? C.sky : C.soft })); });
  b += T(300, 20 + 4 * 62 + 4, '보조 배열 n칸이 필요 (in-place 아님)  ·  O(nlogn)', { b: 1, fs: 14 });
  svg('mergebu', 600, 290, b);
}

// 결정 트리
{
  const N = { r: [320, 40, 'a < b ?'], L: [170, 115, 'b < c ?'], R: [470, 115, 'a < c ?'], LR: [250, 195, 'a < c ?'], RR: [540, 195, 'b < c ?'] };
  const Lf = { LL: [90, 195, 'a, b, c'], RL: [390, 195, 'b, a, c'], LRL: [190, 275, 'a, c, b'], LRR: [310, 275, 'c, a, b'], RRL: [480, 275, 'b, c, a'], RRR: [600, 275, 'c, b, a'] };
  const E = [['r', 'L', '예'], ['r', 'R', '아니오'], ['L', 'LL', '예'], ['L', 'LR', '아니오'], ['R', 'RL', '예'], ['R', 'RR', '아니오'], ['LR', 'LRL', '예'], ['LR', 'LRR', '아니오'], ['RR', 'RRL', '예'], ['RR', 'RRR', '아니오']];
  const P = k => N[k] || Lf[k]; let b = '';
  E.forEach(([a, c, s]) => { const [x1, y1] = P(a), [x2, y2] = P(c); b += Ln(x1, y1 + 16, x2, y2 - 16, { k: 'hi' }) + T((x1 + x2) / 2 + (s == '예' ? -16 : 24), (y1 + y2) / 2, s, { fs: 12, c: s == '예' ? C.ok : C.no, b: 1 }); });
  Object.values(N).forEach(([x, y, s]) => b += B(x - 46, y - 16, 92, 32, s, { f: C.soft, b: 1, fs: 14 }));
  Object.values(Lf).forEach(([x, y, s]) => b += B(x - 40, y - 16, 80, 32, s, { f: C.mint, fs: 14 }));
  b += T(345, 326, '이파리 = 3! = 6개  ·  높이 3 = 최소 비교 횟수  ·  하한 log n! = Ω(nlogn)', { b: 1, fs: 14 });
  svg('dtree', 690, 346, b);
}

// 안정성
{
  const R = [['입력', [[30, 'A'], [20, 'B'], [10, 'C'], [20, 'E']]], ['안정한 정렬', [[10, 'C'], [20, 'B'], [20, 'E'], [30, 'A']]], ['불안정한 정렬', [[10, 'C'], [20, 'E'], [20, 'B'], [30, 'A']]]];
  let b = '';
  R.forEach(([s, v], k) => { const y = 22 + k * 64; b += T(140, y + 18, s, { a: 'end', b: 1, c: [C.ink, C.ok, C.no][k] }); v.forEach(([n, l], i) => b += B(160 + i * 86, y, 78, 36, `${n} ${l}`, { f: l == 'B' ? C.sky : l == 'E' ? C.peach : '#fff', b: l == 'B' || l == 'E' })); });
  b += T(300, 222, '같은 20인데, 안정하면 B가 계속 E보다 앞에 있음', { b: 1, fs: 14 });
  svg('stable', 560, 242, b);
}

// LSD
{
  const a = [329, 457, 657, 839, 436, 720, 355], cols = [a];
  for (let d = 0; d < 3; d++) { const p = 10 ** d; cols.push([...cols[d]].sort((x, y) => Math.floor(x / p) % 10 - Math.floor(y / p) % 10)); }
  eq(cols[3], [...a].sort((x, y) => x - y), 'lsd');
  const H = ['입력', '1의 자리로', '10의 자리로', '100의 자리로']; let b = '';
  cols.forEach((c, k) => { const x = 80 + k * 145; b += T(x, 24, H[k], { b: 1, c: k ? C.hi : C.ink }); c.forEach((v, i) => { const hi = k ? 3 - k : -1; b += T(x, 56 + i * 30, [...String(v)].map((ch, j) => j == hi ? `<tspan fill="${C.cor}" font-weight="700">${ch}</tspan>` : ch).join(''), { raw: 1, fs: 17 }); }); if (k < 3) b += Ln(x + 34, 146, x + 106, 146, { ar: 1 }); });
  b += T(300, 280, '자리마다 안정한 계수 정렬 → 같은 숫자는 원래 순서 유지가 필수', { b: 1, fs: 14 });
  svg('lsd', 600, 300, b);
}

// 외부정렬
{
  let b = '', n = 64, k = 0; const x0 = 170;
  while (true) { const y = 22 + k * 36; b += T(x0 - 14, y + 7, k ? `${k}번째 합병 → ${n}개` : `런 ${n}개 (1GB씩)`, { a: 'end', fs: 13, b: !k || n == 1, c: n == 1 ? C.cor : C.ink }); const sz = 448 / n; for (let i = 0; i < n; i++) b += `<rect x="${x0 + i * sz}" y="${y}" width="${Math.max(sz - 1.5, 1)}" height="14" rx="2" fill="${k ? C.sky : C.peach}"/>`; if (n == 1) break; n /= 2; k++; }
  b += T(320, 22 + 7 * 36 + 10, '64GB, 메모리 1GB, 2개씩 합병 → 합병 6번 = log₂(64)', { b: 1, fs: 14 }) + T(320, 22 + 7 * 36 + 34, 'pass 수 = 런 만들기 1 + 합병 6 = 7', { fs: 14, c: C.hi, b: 1 });
  svg('external', 640, 22 + 7 * 36 + 54, b);
}

// 루저 트리
{
  const run = [12, 5, 9, 3], k = 4, tree = Array(k), win = Array(2 * k);
  for (let s = 0; s < k; s++) win[s + k] = s;
  for (let p = k - 1; p >= 1; p--) { const l = win[2 * p], r = win[2 * p + 1]; win[p] = run[l] <= run[r] ? l : r; tree[p] = run[l] <= run[r] ? r : l; }
  tree[0] = win[1];
  eq(tree.map(s => run[s]), [3, 5, 12, 9], 'loser');
  const pos = { 1: [300, 80], 2: [180, 160], 3: [420, 160] }, lx = [120, 240, 360, 480]; let b = '';
  b += Ln(300, 80, 180, 160, { k: 'hi' }) + Ln(300, 80, 420, 160, { k: 'hi' }) + [0, 1].map(i => Ln(180, 160, lx[i], 240, { k: 'hi' })).join('') + [2, 3].map(i => Ln(420, 160, lx[i], 240, { k: 'hi' })).join('');
  [1, 2, 3].forEach(p => { const [x, y] = pos[p]; b += B(x - 52, y - 20, 104, 40, `${run[tree[p]]} (패자)`, { f: C.pink, b: 1 }) + T(x + 66, y - 14, `tree[${p}]`, { fs: 12, c: C.mute, a: 'start' }); });
  run.forEach((v, s) => b += B(lx[s] - 44, 240, 88, 36, `run${s}: ${v}`, { f: C.soft, fs: 14 }) + T(lx[s], 292, `잎 ${s + k}`, { fs: 12, c: C.mute }));
  b += B(40, 22, 130, 40, 'tree[0] = 3', { f: C.peach, b: 1 }) + T(105, 76, '최종 승자', { c: C.cor, b: 1, fs: 13 }) + Ln(246, 70, 174, 46, { ar: 1, k: 'cor' });
  b += T(300, 322, '작은 값이 이기고, 진 값이 노드에 남음  ·  잎 s의 부모 = (s + k) / 2', { b: 1, fs: 14 });
  svg('loser', 600, 342, b);
}
console.log('ok', fs.readdirSync(__dirname).filter(f => f.endsWith('.svg')).length);
