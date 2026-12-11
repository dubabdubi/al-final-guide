// 알고리즘 진행 애니메이션: 알고리즘을 실제로 돌리면서 단계마다 그림(SVG) 한 장씩 만든다.
// ANIM[이름]() → { w, h, f: [[설명, 그림], ...] }
const C = { ink: '#1f2733', hi: '#3d5a80', ok: '#2f8f73', no: '#d14b5a', soft: '#e8eef6', line: '#c9d3e0', sky: '#cfe0f0', cor: '#e07a5f', mute: '#8592a3', mint: '#d5efe6', pink: '#f8dde0', peach: '#fbe3d9', gray: '#eeeeee' };
const MK = { mute: C.mute, hi: C.hi, ok: C.ok, no: C.no, cor: C.cor };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 15}" fill="${o.c || C.ink}" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''} dominant-baseline="central">${o.raw ? s : esc(s)}</text>`;
const Rc = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 6}" fill="${o.f || '#fff'}" stroke="${o.s || C.line}" stroke-width="${o.sw ?? 2}"/>`;
const B = (x, y, w, h, s, o = {}) => Rc(x, y, w, h, o) + T(x + w / 2, y + h / 2, s, { c: o.tc, b: o.b, fs: o.fs });
const Ln = (x1, y1, x2, y2, o = {}) => { const k = o.k || 'mute'; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.col || MK[k]}" stroke-width="${o.w || 2}"${o.d ? ' stroke-dasharray="6 5"' : ''}${o.ar ? ` marker-end="url(#a-${k})"` : ''}/>`; };
const Ci = (x, y, r, s, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || '#fff'}" stroke="${o.s || C.hi}" stroke-width="${o.sw || 2}"/>` + (s !== '' ? T(x, y, s, { fs: o.fs || 15, b: o.b, c: o.tc }) : '');
const row = (x, y, vals, o = {}) => { const w = o.w || 40, h = o.h || 34; return vals.map((v, i) => B(x + i * w, y, w, h, v, { f: (o.f && o.f(i, v)) || '#fff', r: 0, fs: o.fs, b: o.b && o.b(i, v) })).join(''); };
const lab = (x, y, s, o = {}) => Rc(x - (o.w || 26) / 2, y - 11, o.w || 26, 22, { s: 'none', r: 4 }) + T(x, y, s, { fs: o.fs || 14, b: 1, c: o.c || C.ink });
const MARK = Object.entries(MK).map(([k, c]) => `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('');
const SVG = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="'Gowun Dodum','Malgun Gothic',sans-serif"><defs>${MARK}</defs><rect width="${w}" height="${h}" rx="14" fill="#fff"/>${body}</svg>`;
const sum = a => a.reduce((x, y) => x + y, 0);
const INF = Infinity, fmt = v => v === INF ? '∞' : v;

// 공통 그래프 (크러스컬·프림·다익스트라)
const GV = { A: [90, 80], B: [280, 50], C: [470, 90], D: [150, 220], E: [380, 220] };
const GE = [['A', 'B', 4], ['A', 'D', 2], ['B', 'D', 5], ['B', 'C', 6], ['B', 'E', 3], ['C', 'E', 1], ['D', 'E', 7]];
const W = (u, v) => { const e = GE.find(e => (e[0] == u && e[1] == v) || (e[0] == v && e[1] == u)); return e ? e[2] : INF; };
function graph(es = {}, vs = {}, vl = {}) {
  let b = '';
  GE.forEach(([u, v]) => { const k = es[u + v] || es[v + u]; b += Ln(...GV[u], ...GV[v], k == 'on' ? { k: 'hi', w: 5 } : k == 'try' ? { k: 'cor', w: 5 } : k == 'no' ? { k: 'no', w: 2.5, d: 1 } : { d: 1, col: C.line }); });
  GE.forEach(([u, v, w]) => { const [x1, y1] = GV[u], [x2, y2] = GV[v], k = es[u + v] || es[v + u]; b += lab((x1 + x2) / 2, (y1 + y2) / 2, w, { c: k == 'on' ? C.hi : k == 'try' ? C.cor : k == 'no' ? C.no : C.mute }); });
  Object.entries(GV).forEach(([n, [x, y]]) => { b += Ci(x, y, 20, n, { f: vs[n] || '#fff', b: 1 }); if (vl[n] != null) b += T(x, y + 35, vl[n], { b: 1, c: C.cor, fs: 14 }); });
  return b;
}
const dRow = (D, done, chg, title) => T(24, 286, title, { a: 'start', b: 1, fs: 14 }) + Object.keys(GV).map((n, i) => B(150 + i * 78, 270, 70, 34, `${n}: ${fmt(D[n])}`, { f: done.includes(n) ? C.mint : chg.includes(n) ? C.peach : '#fff', b: chg.includes(n), fs: 14, r: 4 })).join('');

// 간트 차트
const gantt = (M, maxT, u, rows) => { const x0 = 60; let b = ''; const cols = [C.sky, C.mint, C.peach, C.pink, C.soft]; for (let m = 0; m < rows; m++) { const y = 16 + m * 44; b += T(x0 - 10, y + 17, 'M' + (m + 1), { a: 'end', b: 1 }) + Rc(x0, y, maxT * u, 34, { f: '#fafbfd', r: 4, sw: 1 }); (M[m] || []).forEach(([n, s, e, hl], k) => b += B(x0 + s * u, y, (e - s) * u, 34, n, { f: hl ? C.cor : cols[(m + k) % 5], tc: hl ? '#fff' : C.ink, r: 4, fs: 13, b: 1 })); } const ay = 16 + rows * 44 + 4; for (let t = 0; t <= maxT; t++) b += T(x0 + t * u, ay + 8, t, { fs: 12, c: C.mute }); return b; };

const ANIM = {
  // ── 분할정복 ──
  dc() {
    const a = [80, 40, 50, 10, 70, 20, 30, 60], F = [], x0 = 60, w = 56;
    const draw = (lo, hi) => row(x0, 30, a, { w, f: k => lo == null ? '#fff' : k >= lo && k <= hi ? C.mint : '#fff' }) + (lo == null ? '' : Ln(x0 + lo * w + 4, 76, x0 + (hi + 1) * w - 4, 76, { k: 'ok', w: 4 }));
    F.push(['입력. 반씩 나누다가 1개가 되면 합병 시작', draw()]);
    const sort = (lo, hi) => { if (hi <= lo) return; const m = lo + ((hi - lo) >> 1); sort(lo, m); sort(m + 1, hi); const L = a.slice(lo, m + 1), R = a.slice(m + 1, hi + 1), b = [...L, ...R].sort((x, y) => x - y); b.forEach((v, k) => a[lo + k] = v); F.push([`merge(${lo}, ${m}, ${hi}): [${L.join(' ')}] + [${R.join(' ')}] → [${b.join(' ')}]`, draw(lo, hi)]); };
    sort(0, 7);
    return { w: 580, h: 96, f: F };
  },
  quick() {
    const a = [50, 30, 80, 20, 90, 10, 60, 40], F = [], x0 = 66, w = 56;
    const draw = (i, j, hl, fin) => row(x0, 26, a, { w, f: k => fin != null ? (k < fin ? C.mint : k == fin ? C.peach : C.pink) : k == 0 ? C.peach : hl && hl.includes(k) ? C.cor : '#fff', b: k => hl && hl.includes(k) }) + (i != null ? T(x0 + i * w + w / 2, 80, '▲ i', { b: 1, c: C.hi, fs: 16 }) : '') + (j != null ? T(x0 + j * w + w / 2, 104, '▲ j', { b: 1, c: C.no, fs: 16 }) : '');
    const lo = 0, hi = 7, p = a[lo]; let i = lo, j = hi + 1;
    F.push(['피벗 = 맨 왼쪽 값 50', draw()]);
    while (true) {
      while (a[++i] < p) if (i == hi) break;
      F.push([`i 가 오른쪽으로 가다 ${a[i]} 에서 멈춤 (50 이상)`, draw(i, j <= hi ? j : null)]);
      while (p < a[--j]) if (j == lo) break;
      F.push([`j 가 왼쪽으로 가다 ${a[j]} 에서 멈춤 (50 이하)`, draw(i, j)]);
      if (i >= j) { F.push(['i 와 j 가 엇갈림 → 피벗과 a[j] 를 바꿈', draw(i, j, [0, j])]); break; }
      [a[i], a[j]] = [a[j], a[i]]; F.push([`a[i] 와 a[j] 를 바꿈 → ${a[i]}, ${a[j]}`, draw(i, j, [i, j])]);
    }
    [a[lo], a[j]] = [a[j], a[lo]];
    F.push(['50 왼쪽은 작은 값, 오른쪽은 큰 값으로 나뉨', draw(null, null, null, j)]);
    const s = [...a.slice(0, j)].sort((x, y) => x - y).concat(a[j], a.slice(j + 1).sort((x, y) => x - y));
    F.push(['양쪽을 같은 방법으로 순환 호출하면 정렬 끝', row(x0, 26, s, { w, f: () => C.mint })]);
    return { w: 580, h: 120, f: F };
  },

  // ── 그리디 ──
  coin() {
    const F = [], coin = (x, y, v, f) => Ci(x, y, v >= 100 ? 24 : 19, v, { f, s: C.mute, b: 1, fs: v >= 100 ? 14 : 12 });
    const D = [500, 160, 100, 50, 10]; let left = 200; const got = [];
    const draw = (cap2) => T(24, 30, `남은 돈: ${left}원`, { a: 'start', b: 1, fs: 18, c: C.hi }) + got.map((v, i) => coin(50 + i * 52, 90, v, v == 160 ? C.peach : C.soft)).join('') + (cap2 || '');
    F.push(['200원, 동전 500 · 160 · 100 · 50 · 10원. 큰 동전부터!', draw()]);
    for (const d of D) while (left >= d) { left -= d; got.push(d); F.push([`${d}원을 넣을 수 있으니 바로 고름 (번복 안 함)`, draw()]); }
    F.push(['그리디는 5개. 그런데 정답은?', draw(T(400, 90, '→ 5개', { b: 1, c: C.no, fs: 18 }))]);
    F.push(['100원 2개면 끝! 그리디가 최적이 아닌 예', T(24, 30, '정답', { a: 'start', b: 1, fs: 18, c: C.ok }) + coin(50, 90, 100, C.mint) + coin(102, 90, 100, C.mint) + T(400, 90, '→ 2개', { b: 1, c: C.ok, fs: 18 })]);
    return { w: 580, h: 130, f: F };
  },
  kruskal() {
    const F = [], es = {}, par = {}; Object.keys(GV).forEach(v => par[v] = v);
    const f = v => par[v] == v ? v : f(par[v]), sorted = [...GE].sort((a, b) => a[2] - b[2]);
    const list = (k) => T(24, 286, '정렬:', { a: 'start', b: 1, fs: 14 }) + sorted.map(([u, v, w], i) => B(80 + i * 66, 270, 60, 32, `${u}${v} ${w}`, { f: es[u + v] == 'on' ? C.sky : es[u + v] == 'no' ? C.pink : i == k ? C.peach : '#fff', fs: 13, r: 4, b: i == k })).join('');
    F.push(['간선을 가벼운 순서로 정렬', graph(es) + list(-1)]);
    let cnt = 0;
    for (let i = 0; i < sorted.length; i++) {
      const [u, v, w] = sorted[i];
      if (cnt == 4) { F.push(['간선이 4개 = n−1 개 → 끝! 나머지는 볼 필요 없음', graph(es) + list(-1)]); break; }
      es[u + v] = 'try'; F.push([`${u}${v}(${w}) 를 볼 차례`, graph(es) + list(i)]);
      if (f(u) != f(v)) { par[f(u)] = f(v); es[u + v] = 'on'; cnt++; F.push([`${u}${v}(${w}): 사이클 안 생김 → 넣기`, graph(es) + list(i)]); }
      else { es[u + v] = 'no'; F.push([`${u}${v}(${w}): 사이클이 생김 → 버리기`, graph(es) + list(i)]); }
    }
    return { w: 580, h: 316, f: F };
  },
  prim() {
    const F = [], es = {}, inT = ['A'], D = {}, from = {};
    Object.keys(GV).forEach(v => { D[v] = v == 'A' ? 0 : W('A', v); from[v] = 'A'; });
    const vs = () => Object.fromEntries(inT.map(v => [v, C.mint]));
    F.push(['A 에서 시작. D = A 와 이어진 간선 무게', graph(es, vs()) + dRow(D, inT, [], 'D 배열')]);
    while (inT.length < 5) {
      const v = Object.keys(GV).filter(x => !inT.includes(x)).sort((a, b) => D[a] - D[b])[0];
      inT.push(v); es[from[v] + v] = 'on';
      F.push([`D 가 가장 작은 ${v}(${D[v]}) 를 트리에 추가`, graph(es, vs()) + dRow(D, inT, [], 'D 배열')]);
      const chg = []; Object.keys(GV).forEach(x => { if (!inT.includes(x) && W(v, x) < D[x]) { D[x] = W(v, x); from[x] = v; chg.push(x); } });
      if (chg.length) F.push([`${v} 와 이어진 간선이 더 가벼우면 D 갱신: ${chg.map(x => `${x}=${D[x]}`).join(', ')}`, graph(es, vs()) + dRow(D, inT, chg, 'D 배열')]);
    }
    F.push(['MST 완성! 가중치 합 = 2 + 4 + 3 + 1 = 10', graph(es, vs()) + dRow(D, inT, [], 'D 배열')]);
    return { w: 580, h: 316, f: F };
  },
  dij() {
    const F = [], done = [], D = {}, es = {}, from = {};
    Object.keys(GV).forEach(v => D[v] = v == 'A' ? 0 : INF);
    const vs = () => Object.fromEntries(done.map(v => [v, C.mint]));
    F.push(['출발점 A. D[A] = 0, 나머지는 ∞', graph(es, vs()) + dRow(D, done, ['A'], '거리 D')]);
    while (done.length < 5) {
      const v = Object.keys(GV).filter(x => !done.includes(x)).sort((a, b) => D[a] - D[b])[0];
      done.push(v); if (from[v]) es[from[v] + v] = 'on';
      F.push([`확정 안 된 점 중 D 가 가장 작은 ${v}(${D[v]}) 를 확정`, graph(es, vs()) + dRow(D, done, [], '거리 D')]);
      const chg = []; Object.keys(GV).forEach(x => { if (!done.includes(x) && D[v] + W(v, x) < D[x]) { D[x] = D[v] + W(v, x); from[x] = v; chg.push(x); } });
      if (chg.length) F.push([`간선 완화: ${chg.map(x => `D[${x}] = ${D[v]} + ${W(v, x)} = ${D[x]}`).join(', ')}`, graph(es, vs(), Object.fromEntries(chg.map(x => [x, `${D[v]}+${W(v, x)}`]))) + dRow(D, done, chg, '거리 D')]);
    }
    F.push(['끝! 프림과 달리 D 에는 출발점부터 쌓인 거리', graph(es, vs()) + dRow(D, done, [], '거리 D')]);
    return { w: 580, h: 316, f: F };
  },
  frac() {
    const I = [['백금', 10, 60, C.peach], ['금', 15, 75, C.sky], ['은', 25, 10, C.mint], ['주석', 50, 5, C.soft]], F = [], x0 = 60, u = 12;
    const draw = (n, part) => { let b = I.map(([nm, g, v, f], i) => B(24 + i * 138, 16, 128, 50, `${nm} ${g}g · 1g당 ${+(v / g).toFixed(1)}만`, { f: i < n ? C.gray : f, fs: 13, b: i == n - 1 })).join(''); let x = x0, tot = 0; I.slice(0, n).forEach(([nm, g, v, f], i) => { const gg = i == 2 && part ? part : g; b += B(x, 96, gg * u, 44, `${nm} ${gg}g`, { f, r: 0, fs: 13 }); x += gg * u; tot += v * gg / g; }); return b + Rc(x0, 96, 40 * u, 44, { f: 'none', s: C.ink, r: 4 }) + T(x0 + 40 * u + 10, 118, '40g', { a: 'start', fs: 13, c: C.mute }) + T(x0, 162, `담은 가치: ${tot}만 원`, { a: 'start', b: 1, c: C.cor, fs: 16 }); };
    F.push(['1그램당 가치가 큰 순서로 줄 세우기', draw(0)]);
    F.push(['백금 10g 을 통째로 (남은 용량 30g)', draw(1)]);
    F.push(['금 15g 을 통째로 (남은 용량 15g)', draw(2)]);
    F.push(['은은 25g 인데 15g 만 남음 → 잘라서 15g 만', draw(3, 15)]);
    F.push(['배낭이 꽉 참! 60 + 75 + 6 = 141만 원', draw(3, 15)]);
    return { w: 600, h: 180, f: F };
  },
  huff() {
    // 큐에 든 트리들(숲)을 그대로 그리고, 가장 작은 두 개를 묶어 트리를 키워 간다
    let forest = [['T', 90], ['G', 120], ['C', 270], ['A', 450]].map(([s, w]) => ({ s, w }));
    const F = [], LW = 128, LH = 72, code = new Map();
    const draw = (hl = [], nw = null, path = [], note = '') => {
      const pos = new Map(); let idx = 0, b = '';
      const place = (n, d, t) => {
        if (!n.l) { pos.set(n, [80 + idx * LW + t * 24, 40 + d * LH]); idx++; return; }
        place(n.l, d + 1, t); place(n.r, d + 1, t);
        pos.set(n, [(pos.get(n.l)[0] + pos.get(n.r)[0]) / 2, 40 + d * LH]);
      };
      forest.forEach((n, t) => place(n, 0, t));
      const edges = n => {
        if (!n.l) return;
        [[n.l, '0'], [n.r, '1']].forEach(([c, bit]) => {
          const [x1, y1] = pos.get(n), [x2, y2] = pos.get(c), on = path.includes(n) && path.includes(c);
          b += Ln(x1, y1, x2, y2, on ? { k: 'cor', w: 5 } : { k: 'hi', w: 2.5 });
          b += lab((x1 + x2) / 2 + (bit == '0' ? -14 : 14), (y1 + y2) / 2 - 6, bit, { c: bit == '0' ? C.hi : C.cor, w: 20 });
          edges(c);
        });
      };
      forest.forEach(edges);
      pos.forEach(([x, y], n) => {
        if (n.l) b += Ci(x, y, 23, n.w, { f: n === nw ? C.mint : hl.includes(n) || path.includes(n) ? C.peach : C.soft, b: 1, fs: 13 });
        else {
          const on = path.includes(n);
          b += B(x - 38, y - 20, 76, 40, `${n.s} · ${n.w}`, { f: on ? C.cor : hl.includes(n) ? C.peach : C.sky, tc: on ? '#fff' : C.ink, b: 1, fs: 15 });
          if (code.has(n)) b += T(x, y + 36, code.get(n), { b: 1, fs: 17, c: C.cor });
        }
      });
      b += T(24, 326, note || '큐: ' + forest.map(n => n.w).join(', '), { a: 'start', b: 1, fs: 15, c: note ? C.cor : C.mute });
      return b;
    };
    F.push(['빈도가 작은 순서로 큐에 넣음 (노드 4개 = 트리 4그루)', draw()]);
    while (forest.length > 1) {
      forest.sort((a, b) => a.w - b.w);
      const [x, y] = forest, nm = n => n.l ? n.w : `${n.s}(${n.w})`;
      F.push([`가장 작은 두 개 ${nm(x)}, ${nm(y)} 를 꺼냄`, draw([x, y])]);
      const n = { w: x.w + y.w, l: x, r: y };
      forest = [n, ...forest.slice(2)].sort((a, b) => a.w - b.w);
      F.push([`둘을 자식으로 묶어 ${x.w} + ${y.w} = ${n.w} 을 만들어 큐에 다시 넣음 (작은 쪽이 왼쪽)`, draw([], n)]);
    }
    F.push(['트리 완성! 왼쪽 가지는 0, 오른쪽 가지는 1', draw()]);
    const walk = (n, s, p) => { if (!n.l) { leaves.push([n, s, [...p, n]]); return; } walk(n.l, s + '0', [...p, n]); walk(n.r, s + '1', [...p, n]); };
    const leaves = []; walk(forest[0], '', []);
    leaves.sort((a, b) => a[1].length - b[1].length);
    leaves.forEach(([n, s, p]) => { code.set(n, s); F.push([`${n.s}: 루트에서 ${n.s} 까지 내려가며 숫자를 읽으면 ${s}`, draw([], null, p)]); });
    F.push(['자주 나오는 A 는 짧게, 드문 T·G 는 길게', draw([], null, [], '총 비트 = 450×1 + 270×2 + 90×3 + 120×3 = 1,620')]);
    return { w: 600, h: 344, f: F };
  },
  jobs() {
    const J = [['t1', 7, 8], ['t2', 3, 7], ['t3', 1, 5], ['t4', 5, 9], ['t5', 0, 2], ['t6', 6, 8], ['t7', 1, 6]].sort((a, b) => a[1] - b[1]), M = [], F = [];
    F.push([`시작 시간 순서: ${J.map(j => `${j[0]}[${j[1]},${j[2]}]`).join(' ')}`, gantt(M, 9, 54, 3)]);
    J.forEach(j => { let m = M.findIndex(q => q[q.length - 1][2] <= j[1]); const nw = m < 0; if (nw) { M.push([]); m = M.length - 1; } M.forEach(q => q.forEach(x => x[3] = 0)); M[m].push([...j, 1]); F.push([nw ? `${j[0]}: 비어 있는 기계가 없음 → 새 기계 M${m + 1}` : `${j[0]}: M${m + 1} 이 ${j[1]} 전에 끝났으니 M${m + 1} 에 배정`, gantt(M, 9, 54, 3)]); });
    M.forEach(q => q.forEach(x => x[3] = 0)); F.push(['끝! 기계 3대면 충분', gantt(M, 9, 54, 3)]);
    return { w: 580, h: 170, f: F };
  },

  // ── DP ──
  edit() {
    const S = 'strong', Tt = 'stone', m = 6, n = 5, E = []; const F = [];
    for (let i = 0; i <= m; i++) { E.push([]); for (let j = 0; j <= n; j++) E[i][j] = !i ? j : !j ? i : Math.min(E[i][j - 1] + 1, E[i - 1][j] + 1, E[i - 1][j - 1] + (S[i - 1] == Tt[j - 1] ? 0 : 1)); }
    const x0 = 40, y0 = 14, w = 40;
    const draw = (r, hl) => { let b = row(x0 + w, y0, ['ε', ...Tt], { w, f: () => C.soft, b: () => 1 }); for (let i = 0; i <= m; i++) b += B(x0, y0 + (i + 1) * w, w, w, i ? S[i - 1] : 'ε', { f: C.soft, r: 0, b: 1 }) + row(x0 + w, y0 + (i + 1) * w, E[i].map(v => i <= r ? v : ''), { w, h: w, f: j => i == r && hl ? C.peach : i > r ? '#fafafa' : !i || !j ? C.sky : '#fff' }); return b; };
    const why = i => { const s = S[i - 1]; return `${s} 행: 글자가 같으면 대각선 그대로, 다르면 셋 중 최소 + 1`; };
    F.push(['0번 행 = 0, 1, 2, … (ε 에서 삽입 횟수)', draw(0, 1)]);
    for (let i = 1; i <= m; i++) F.push([why(i), draw(i, 1)]);
    F.push(['오른쪽 아래 칸 = 2. strong → stone 편집거리 2', draw(m, 0) + Rc(x0 + (n + 1) * w, y0 + (m + 1) * w, w, w, { f: 'none', s: C.cor, sw: 4, r: 0 })]);
    return { w: 340, h: 340, f: F };
  },
  knap() {
    const It = [[5, 10], [4, 40], [6, 30], [3, 50]], Cc = 10, K = [Array(Cc + 1).fill(0)], F = [];
    It.forEach(([wi, vi], i) => { K.push([]); for (let w = 0; w <= Cc; w++) K[i + 1][w] = wi > w ? K[i][w] : Math.max(K[i][w], K[i][w - wi] + vi); });
    const x0 = 110, y0 = 14, w = 40, h = 32;
    const draw = (r) => { let b = row(x0, y0, [...Array(Cc + 1).keys()].map(v => 'w' + v), { w, h, f: () => C.soft, fs: 12 }); K.forEach((rw, i) => { b += T(x0 - 8, y0 + (i + 1) * h + h / 2, i ? `${i}: (${It[i - 1]})` : '0', { a: 'end', fs: 13, b: 1 }) + row(x0, y0 + (i + 1) * h, rw.map(v => i <= r ? v : ''), { w, h, fs: 13, f: j => i == r ? C.peach : i > r ? '#fafafa' : '#fff' }); }); return b; };
    F.push(['0번 행: 물건이 없으니 전부 0', draw(0)]);
    It.forEach(([wi, vi], i) => F.push([`물건 ${i + 1} (무게 ${wi}, 가치 ${vi}): w < ${wi} 은 위 칸 그대로, 아니면 max(위, K[${i}, w−${wi}] + ${vi})`, draw(i + 1)]));
    F.push([`K[4, 10] = ${K[4][10]} 이 답`, draw(4) + Rc(x0 + 10 * w, y0 + 5 * h, w, h, { f: 'none', s: C.cor, sw: 4, r: 0 })]);
    return { w: 580, h: 200, f: F };
  },
  floyd() {
    let D = [[0, 4, 11], [6, 0, 2], [3, INF, 0]]; const F = [];
    const draw = (k, chg) => { let b = ''; const gx = 70, gy = 20, s = 64; for (let i = 0; i < 3; i++) { b += T(gx - 16, gy + (i + .5) * s, i + 1, { b: 1 }) + T(gx + (i + .5) * s, gy - 8 + 0, '', {}); for (let j = 0; j < 3; j++) { const fix = k != null && (i == k || j == k), c = chg.some(([a, b2]) => a == i && b2 == j); b += B(gx + j * s, gy + i * s, s, s, fmt(D[i][j]), { r: 0, f: c ? C.peach : fix ? C.soft : '#fff', b: c, fs: 17 }); } } for (let j = 0; j < 3; j++) b += T(gx + (j + .5) * s, gy + 3 * s + 14, j + 1, { b: 1, c: C.mute }); return b; };
    F.push(['A⁰: 처음 인접 행렬 (길 없으면 ∞)', draw(null, [])]);
    for (let k = 0; k < 3; k++) {
      F.push([`A${'¹²³'[k]}: ${k + 1}번 점을 거쳐 가도 됨. ${k + 1}행·${k + 1}열은 그대로`, draw(k, [])]);
      const chg = [], N = D.map(r => r.slice());
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (D[i][k] + D[k][j] < D[i][j]) { N[i][j] = D[i][k] + D[k][j]; chg.push([i, j, `D[${i + 1}][${j + 1}] = ${D[i][k]}+${D[k][j]}`]); }
      D = N; F.push([chg.length ? `더 짧아진 칸: ${chg.map(c => c[2] + ' = ' + D[c[0]][c[1]]).join(', ')}` : '바뀐 칸 없음', draw(k, chg)]);
    }
    F.push(['A³ 완성 = 모든 점 쌍의 최단 거리', draw(null, [])]);
    return { w: 320, h: 240, f: F };
  },
  chain() {
    const d = [10, 20, 5, 15, 30], n = 4, Cm = [...Array(n + 1)].map(() => Array(n + 1).fill(null)), F = [];
    const draw = (hl) => { let b = ''; const gx = 90, gy = 20, s = 92, h = 44; for (let j = 1; j <= n; j++) b += T(gx + (j - .5) * s, gy - 4 + 0, '', {}) + T(gx + (j - .5) * s, gy + 6, 'j=' + j, { b: 1, c: C.mute, fs: 13 }); for (let i = 1; i <= n; i++) { b += T(gx - 14, gy + 20 + (i - .5) * h, 'i=' + i, { a: 'end', b: 1, c: C.mute, fs: 13 }); for (let j = 1; j <= n; j++) b += B(gx + (j - 1) * s, gy + 20 + (i - 1) * h, s, h, j < i ? '' : Cm[i][j] == null ? '' : Cm[i][j].toLocaleString(), { r: 0, f: j < i ? '#f4f4f4' : hl == j - i ? C.peach : Cm[i][j] == null ? '#fafafa' : '#fff', b: hl == j - i }); } return b + T(gx, gy + 20 + n * h + 22, `d = ${d.join(', ')}  (A1 10×20, A2 20×5, A3 5×15, A4 15×30)`, { a: 'start', fs: 13 }); };
    for (let i = 1; i <= n; i++) Cm[i][i] = 0;
    F.push(['대각선 C[i,i] = 0 (행렬 하나는 곱할 게 없음)', draw(0)]);
    for (let L = 1; L < n; L++) { for (let i = 1; i + L <= n; i++) { const j = i + L; let best = INF; for (let k = i; k < j; k++) best = Math.min(best, Cm[i][k] + Cm[k + 1][j] + d[i - 1] * d[k] * d[j]); Cm[i][j] = best; } F.push([`행렬 ${L + 1}개짜리 구간: 자르는 위치 k 를 다 해 보고 최소`, draw(L)]); }
    F.push(['C[1,4] = 4,750 이 답', draw(3)]);
    return { w: 500, h: 270, f: F };
  },
  rod() {
    const p = [0, 1, 5, 8, 9], R = [0], how = [[]], F = [];
    const draw = (j) => { let b = row(80, 20, ['p', ...p.slice(1)], { w: 70, f: i => i ? '#fff' : C.soft, b: i => !i }) + row(80, 70, ['R', ...[1, 2, 3, 4].map(i => R[i] ?? '')], { w: 70, f: i => !i ? C.soft : i == j ? C.peach : '#fff', b: i => !i || i == j }); b += T(60, 37, '가격', { a: 'end', fs: 13, c: C.mute }) + T(60, 87, '최고', { a: 'end', fs: 13, c: C.mute }); if (j) { let x = 80; how[j].forEach(c => { b += B(x, 130, c * 60 - 4, 30, c + '칸', { f: C.peach, fs: 13 }); x += c * 60; }); } return b; };
    F.push(['R(0) = 0. 길이 1 부터 차례로', draw(0)]);
    for (let j = 1; j <= 4; j++) { let best = -1, bk = 0; for (let k = 1; k <= j; k++) if (p[k] + R[j - k] > best) { best = p[k] + R[j - k]; bk = k; } R[j] = best; how[j] = [bk, ...how[j - bk]]; F.push([`R(${j}) = max(p[k] + R(${j}−k)) = ${best}  (${how[j].join(' + ')} 칸으로 자르기)`, draw(j)]); }
    return { w: 460, h: 176, f: F };
  },
  coindp() {
    const dd = [16, 10, 5, 1], Cc = [0], F = [], x0 = 18, w = 26;
    const draw = (j, k) => Cc.map((_, i) => T(x0 + i * w + w / 2, 18, i, { fs: 11, c: C.mute })).join('') + row(x0, 30, [...Array(21).keys()].map(i => Cc[i] ?? ''), { w, h: 30, fs: 13, f: i => i == j ? C.peach : i == j - k ? C.sky : i > Cc.length - 1 ? '#fafafa' : '#fff', b: i => i == j }) + (k ? T(x0, 86, `C[${j}] = C[${j}−${k}] + 1 = ${Cc[j - k]} + 1 = ${Cc[j]}`, { a: 'start', b: 1, c: C.cor }) : '');
    F.push(['C[0] = 0. 동전 16, 10, 5, 1원으로 20원 만들기', draw(0, 0)]);
    for (let j = 1; j <= 20; j++) { let best = INF, bk = 0; dd.forEach(x => { if (x <= j && Cc[j - x] + 1 < best) { best = Cc[j - x] + 1; bk = x; } }); Cc[j] = best; F.push([`${j}원: 마지막 동전을 ${bk}원으로 하는 게 최소`, draw(j, bk)]); }
    F.push(['C[20] = 2 (10원 두 개). 그리디는 16+1+1+1+1 = 5개', draw(20, 10)]);
    return { w: 580, h: 104, f: F };
  },

  // ── 근사 ──
  tsp() {
    const P = { A: [70, 160], B: [180, 60], C: [240, 135], D: [400, 90], E: [400, 250] }, mst = [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']], walk = ['A', 'B', 'A', 'C', 'D', 'C', 'E', 'C', 'A'], F = [];
    const base = (seen) => mst.map(([u, v]) => Ln(...P[u], ...P[v], { w: 8, col: C.line })).join('') + Object.entries(P).map(([n, [x, y]]) => Ci(x, y, 20, n, { f: seen && seen.includes(n) ? C.mint : C.soft, b: 1 })).join('');
    const arrow = (u, v, k) => { const [x1, y1] = P[u], [x2, y2] = P[v], L = Math.hypot(x2 - x1, y2 - y1), r = 24 / L; return Ln(x1 + (x2 - x1) * r, y1 + (y2 - y1) * r, x2 - (x2 - x1) * r, y2 - (y2 - y1) * r, { k, w: 3, ar: 1 }); };
    const txt = (a, b) => T(450, 140, a, { a: 'start', fs: 14 }) + T(450, 166, b || '', { a: 'start', fs: 14, b: 1, c: C.cor });
    F.push(['MST 를 먼저 구함 (회색 굵은 선)', base()]);
    for (let i = 1; i < walk.length; i++) F.push([`MST 따라 돌기: ${walk.slice(0, i + 1).join(' ')}`, base(walk.slice(0, i + 1)) + Array.from({ length: i }, (_, t) => arrow(walk[t], walk[t + 1], t == i - 1 ? 'cor' : 'mute')).join('')]);
    const tour = ['A', 'B', 'C', 'D', 'E', 'A'];
    for (let i = 1; i < tour.length; i++) F.push([i == tour.length - 1 ? '마지막에 출발 도시 A 로 돌아옴 → 근사해 완성' : `이미 나온 도시는 건너뜀: ${tour.slice(0, i + 1).join(' ')}`, base(tour) + Array.from({ length: i }, (_, t) => arrow(tour[t], tour[t + 1], 'cor')).join('')]);
    return { w: 460, h: 290, f: F };
  },
  vc() {
    const P = { 1: [200, 60], 2: [80, 170], 3: [200, 250], 4: [340, 150], 5: [470, 90], 6: [510, 240] }, E = [[1, 2], [1, 3], [1, 4], [2, 3], [4, 5], [5, 6]], F = [], st = {}, cov = new Set();
    const draw = () => E.map(([u, v]) => Ln(...P[u], ...P[v], st[u + '-' + v] == 'on' ? { k: 'cor', w: 6 } : st[u + '-' + v] == 'try' ? { k: 'hi', w: 5 } : st[u + '-' + v] == 'no' ? { col: C.line, w: 2, d: 1 } : { w: 2 })).join('') + Object.entries(P).map(([n, [x, y]]) => Ci(x, y, 20, n, { f: cov.has(+n) ? C.peach : '#fff', s: cov.has(+n) ? C.cor : C.mute, b: 1 })).join('');
    F.push(['간선을 하나씩 봄', draw()]);
    E.forEach(([u, v]) => { const k = u + '-' + v; st[k] = 'try'; F.push([`간선 ${k} 를 볼 차례`, draw()]); if (!cov.has(u) && !cov.has(v)) { cov.add(u); cov.add(v); st[k] = 'on'; F.push([`${u}, ${v} 둘 다 아직 안 덮임 → 매칭에 넣고 양 끝점을 커버에`, draw()]); } else { st[k] = 'no'; F.push([`이미 덮인 점이 있음 → 건너뜀`, draw()]); } });
    F.push(['커버 4개 (최적은 3개) → 2배를 넘지 않음', draw()]);
    return { w: 580, h: 290, f: F };
  },
  bin() {
    const it = [7, 5, 6, 4, 2, 3, 7, 5], Cp = 10, F = [], cols = { 7: C.sky, 5: C.mint, 6: C.peach, 4: C.pink, 2: C.soft, 3: '#e6dcf2' }, u = 9;
    const Ms = [['FF', '최초 적합'], ['NF', '다음 적합'], ['BF', '최선 적합'], ['WF', '최악 적합']], S = Ms.map(() => ({ bins: [], last: -1, hl: -1 }));
    const put = (s, mode, x) => { let k = -1; const bins = s.bins; if (mode == 'NF') { if (s.last >= 0 && sum(bins[s.last]) + x <= Cp) k = s.last; } else bins.forEach((bn, i) => { const t = sum(bn); if (t + x > Cp) return; if (k < 0 || (mode == 'BF' && t > sum(bins[k])) || (mode == 'WF' && t < sum(bins[k]))) k = i; }); if (k < 0) { bins.push([]); k = bins.length - 1; } bins[k].push(x); s.last = k; s.hl = k; };
    const draw = () => Ms.map(([m, nm], q) => { const ox = 14 + (q % 2) * 292, oy = 10 + Math.floor(q / 2) * 136, s = S[q]; let b = T(ox, oy + 8, `${nm} (${s.bins.length}통)`, { a: 'start', b: 1, fs: 13 }); s.bins.forEach((bn, i) => { const x = ox + 6 + i * 40; let y = oy + 26 + Cp * u; bn.forEach((v, t) => { y -= v * u; b += B(x, y, 32, v * u, v, { f: i == s.hl && t == bn.length - 1 ? C.cor : cols[v], tc: i == s.hl && t == bn.length - 1 ? '#fff' : C.ink, r: 2, fs: 11, sw: 1.5 }); }); b += Rc(x, oy + 26, 32, Cp * u, { f: 'none', s: C.ink, r: 3 }); }); return b; }).join('');
    F.push([`물건 ${it.join(', ')} 을 크기 10 통에 차례로`, draw()]);
    it.forEach((x, i) => { Ms.forEach(([m], q) => put(S[q], m, x)); F.push([`${i + 1}번째 물건 ${x}: 네 방법이 각자 고른 통 (주황)`, draw()]); });
    S.forEach(s => s.hl = -1); F.push(['결과: 최초 5통, 다음 6통, 최선 5통, 최악 5통', draw()]);
    return { w: 600, h: 284, f: F };
  },
  ajob() {
    const t = [5, 2, 4, 3, 4, 7, 9, 2, 4, 1], end = [0, 0, 0, 0], M = [[], [], [], []], F = [];
    F.push([`작업 길이 ${t.join(', ')} 을 기계 4대에`, gantt(M, 13, 36, 4)]);
    t.forEach((d, i) => { let m = 0; end.forEach((e, k) => { if (e < end[m]) m = k; }); M.forEach(q => q.forEach(x => x[3] = 0)); M[m].push(['t' + (i + 1), end[m], end[m] + d, 1]); F.push([`t${i + 1}(${d}): 지금 가장 빨리 끝나는 M${m + 1} (${end[m]}) 에 배정`, gantt(M, 13, 36, 4)]); end[m] += d; });
    M.forEach(q => q.forEach(x => x[3] = 0)); F.push(['가장 늦게 끝나는 시간 13', gantt(M, 13, 36, 4)]);
    return { w: 560, h: 220, f: F };
  },
  cluster() {
    const P = [[60, 60], [90, 110], [130, 70], [110, 230], [160, 260], [200, 200], [300, 90], [330, 140], [380, 60], [430, 250], [480, 210], [500, 270], [520, 140], [260, 260]], Cn = [0], F = [];
    const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), cols = [C.sky, C.mint, C.peach];
    const draw = (far, lines) => { const own = P.map((_, i) => { let m = 0; Cn.forEach((c, j) => { if (dist(i, c) < dist(i, Cn[m])) m = j; }); return m; }); let b = ''; if (lines) P.forEach(([x, y], i) => { if (!Cn.includes(i)) b += Ln(x, y, ...P[Cn[own[i]]], { w: 1, col: C.line }); }); if (far != null) b += Ln(...P[far[0]], ...P[far[1]], { d: 1, k: 'cor', w: 2.5 }); P.forEach(([x, y], i) => { const c = Cn.indexOf(i); b += c >= 0 ? Ci(x, y, 16, c + 1, { f: C.cor, s: C.cor, tc: '#fff', b: 1 }) : `<circle cx="${x}" cy="${y}" r="8" fill="${lines ? cols[own[i]] : '#fff'}" stroke="${C.mute}" stroke-width="1.5"/>`; }); return b; };
    F.push(['아무 점이나 첫 센터 ①', draw()]);
    while (Cn.length < 3) { let far = 0, fd = -1, from = 0; P.forEach((_, i) => { let d = INF, c0 = 0; Cn.forEach(c => { if (dist(i, c) < d) { d = dist(i, c); c0 = c; } }); if (d > fd) { fd = d; far = i; from = c0; } }); F.push(['센터들과 가장 멀리 떨어진 점 찾기', draw([from, far])]); Cn.push(far); F.push([`그 점이 다음 센터 ${'①②③'[Cn.length - 1]}`, draw()]); }
    F.push(['각 점은 가장 가까운 센터의 클러스터로', draw(null, 1)]);
    return { w: 580, h: 300, f: F };
  },

  // ── 정렬 ──
  selins() {
    let a = [50, 20, 40, 10, 30]; const F = [], x0 = 70, w = 60;
    const draw = (t, f, mark) => T(24, 18, t, { a: 'start', b: 1, c: C.hi }) + row(x0, 36, a, { w, f }) + (mark || '');
    F.push(['선택 정렬', draw('선택 정렬', () => '#fff')]);
    for (let i = 0; i < 4; i++) { let m = i; for (let j = i + 1; j < 5; j++) if (a[j] < a[m]) m = j; F.push([`i=${i}: 남은 것 중 최솟값 ${a[m]} 을 찾음`, draw('선택 정렬', k => k < i ? C.mint : k == m ? C.pink : k == i ? C.sky : '#fff')]); [a[i], a[m]] = [a[m], a[i]]; F.push([`a[${i}] 와 교환 → 앞 ${i + 1}개 정렬됨`, draw('선택 정렬', k => k <= i ? C.mint : '#fff')]); }
    a = [50, 20, 40, 10, 30];
    F.push(['삽입 정렬 (같은 입력)', draw('삽입 정렬', k => k == 0 ? C.mint : '#fff')]);
    for (let i = 1; i < 5; i++) { let j = i; F.push([`i=${i}: 현재 원소 ${a[i]}`, draw('삽입 정렬', k => k == i ? C.sky : k < i ? C.mint : '#fff')]); while (j > 0 && a[j] < a[j - 1]) { [a[j], a[j - 1]] = [a[j - 1], a[j]]; j--; F.push([`왼쪽 이웃보다 작아서 swap`, draw('삽입 정렬', k => k == j ? C.sky : k <= i ? C.mint : '#fff')]); } F.push([j > 0 ? `왼쪽 ${a[j - 1]} 보다 크니까 멈춤` : '맨 앞까지 옴', draw('삽입 정렬', k => k <= i ? C.mint : '#fff')]); }
    return { w: 440, h: 84, f: F };
  },
  shell() {
    const a = [65, 95, 90, 80, 55, 70, 35, 50, 10, 25, 40, 30], cols = [C.sky, C.mint, C.peach, C.pink], x0 = 20, w = 46, F = [];
    const draw = (g, h) => a.map((_, i) => T(x0 + i * w + w / 2, 14, i, { fs: 11, c: C.mute })).join('') + row(x0, 26, a, { w, f: i => h == 1 ? C.mint : g == null ? cols[i % 4] : i % 4 == g ? cols[g] : '#f6f6f6', b: i => g != null && i % 4 == g });
    F.push(['h = 4: 4칸 간격으로 같은 색끼리 한 묶음', draw(null)]);
    for (let g = 0; g < 4; g++) { const idx = []; for (let i = g; i < 12; i += 4) idx.push(i); F.push([`인덱스 ${idx.join(', ')} 묶음`, draw(g)]); const v = idx.map(i => a[i]).sort((x, y) => x - y); idx.forEach((i, k) => a[i] = v[k]); F.push([`이 묶음만 삽입 정렬 → ${v.join(' ')}`, draw(g)]); }
    F.push(['4-정렬 끝: 작은 수는 앞, 큰 수는 뒤로', draw(null)]);
    a.sort((x, y) => x - y); F.push(['h = 4/3 = 1: 보통 삽입 정렬로 마무리', draw(null, 1)]);
    return { w: 600, h: 74, f: F };
  },
  heap() {
    const a = [null, 30, 50, 20, 80, 10, 70, 40], n = 7, F = []; let hs = n;
    const pos = { 1: [250, 30], 2: [140, 90], 3: [360, 90], 4: [80, 150], 5: [200, 150], 6: [300, 150], 7: [420, 150] };
    const draw = (hl = []) => { let b = ''; for (let i = 2; i <= n; i++) b += Ln(...pos[i >> 1], ...pos[i], { col: i <= hs ? C.hi : C.line }); for (let i = 1; i <= n; i++) { const [x, y] = pos[i]; b += Ci(x, y, 21, a[i], { f: i > hs ? C.gray : hl.includes(i) ? C.peach : C.soft, s: i > hs ? C.line : C.hi, b: 1 }); } return b + row(60, 196, a.slice(1), { w: 54, f: i => i + 1 > hs ? C.mint : hl.includes(i + 1) ? C.peach : '#fff', fs: 14 }) + T(40, 213, 'a', { a: 'end', b: 1, c: C.mute }); };
    const dh = (p, cap) => { while (2 * p <= hs) { let s = 2 * p; if (s < hs && a[s] < a[s + 1]) s++; if (!(a[p] < a[s])) break; [a[p], a[s]] = [a[s], a[p]]; F.push([cap + `: ${a[s]} 이 큰 자식 ${a[p]} 과 자리 바꿈`, draw([p, s])]); p = s; } };
    F.push(['입력 a[1..7]. 먼저 최대 힙 만들기 (i = 3, 2, 1)', draw()]);
    for (let i = n >> 1; i > 0; i--) { F.push([`downheap(${i})`, draw([i])]); dh(i, `downheap(${i})`); }
    F.push(['최대 힙 완성! 루트가 최댓값', draw([1])]);
    for (let t = 0; t < 3; t++) { [a[1], a[hs]] = [a[hs], a[1]]; F.push([`루트 ${a[hs]} 를 맨 끝과 바꿈 → 정렬된 자리(초록)`, draw([1, hs])]); hs--; dh(1, 'downheap(1)'); }
    F.push(['이걸 n−1 번 반복하면 정렬 끝', draw()]);
    return { w: 500, h: 240, f: F };
  },
  mergebu() {
    const a = [80, 40, 50, 10, 70, 20, 30, 60], F = [], x0 = 40, w = 56;
    const draw = (sz, hl) => a.map((v, i) => B(x0 + i * w + Math.floor(i / sz) * 8, 26, w, 36, v, { r: 0, f: hl != null && Math.floor(i / sz) == hl ? C.peach : Math.floor(i / sz) % 2 ? C.sky : C.soft, b: hl != null && Math.floor(i / sz) == hl })).join('');
    F.push(['처음: 1개짜리 묶음 8개', draw(1)]);
    for (let s = 1; s < 8; s *= 2) for (let lo = 0; lo < 8; lo += 2 * s) { const L = a.slice(lo, lo + s), R = a.slice(lo + s, lo + 2 * s), m = [...L, ...R].sort((x, y) => x - y); a.splice(lo, 2 * s, ...m); F.push([`${2 * s}개씩: [${L.join(' ')}] + [${R.join(' ')}] → [${m.join(' ')}]`, draw(2 * s, lo / (2 * s))]); }
    F.push(['정렬 끝 (보조 배열 n 칸 필요)', draw(8)]);
    return { w: 540, h: 80, f: F };
  },
  dtree() {
    const N = { r: [320, 34, 'a < b ?'], L: [170, 104, 'b < c ?'], R: [470, 104, 'a < c ?'], LR: [250, 174, 'a < c ?'], RR: [540, 174, 'b < c ?'] };
    const Lf = { LL: [90, 174, 'a, b, c'], RL: [390, 174, 'b, a, c'], LRL: [190, 244, 'a, c, b'], LRR: [310, 244, 'c, a, b'], RRL: [480, 244, 'b, c, a'], RRR: [600, 244, 'c, b, a'] };
    const E = [['r', 'L', '예'], ['r', 'R', '아니오'], ['L', 'LL', '예'], ['L', 'LR', '아니오'], ['R', 'RL', '예'], ['R', 'RR', '아니오'], ['LR', 'LRL', '예'], ['LR', 'LRR', '아니오'], ['RR', 'RRL', '예'], ['RR', 'RRR', '아니오']];
    const Pp = k => N[k] || Lf[k];
    const draw = (path) => { let b = ''; E.forEach(([p, c, s]) => { const [x1, y1] = Pp(p), [x2, y2] = Pp(c), on = path.includes(p) && path.includes(c); b += Ln(x1, y1 + 16, x2, y2 - 16, on ? { k: 'cor', w: 4 } : { k: 'hi' }) + T((x1 + x2) / 2 + (s == '예' ? -16 : 24), (y1 + y2) / 2, s, { fs: 12, c: s == '예' ? C.ok : C.no, b: 1 }); }); Object.entries(N).forEach(([k, [x, y, s]]) => b += B(x - 46, y - 16, 92, 32, s, { f: path.includes(k) ? C.peach : C.soft, b: 1, fs: 14 })); Object.entries(Lf).forEach(([k, [x, y, s]]) => b += B(x - 40, y - 16, 80, 32, s, { f: path.includes(k) ? C.cor : C.mint, tc: path.includes(k) ? '#fff' : C.ink, b: path.includes(k), fs: 14 })); return b; };
    const F = [['a = 20, b = 30, c = 10 을 정렬해 보자', draw([])], ['a < b ? 20 < 30 → 예', draw(['r'])], ['b < c ? 30 < 10 → 아니오', draw(['r', 'L'])], ['a < c ? 20 < 10 → 아니오', draw(['r', 'L', 'LR'])], ['이파리 도착: c, a, b = 10, 20, 30. 비교 3번 = 높이', draw(['r', 'L', 'LR', 'LRR'])], ['이파리 3! = 6개 → 높이 ≥ log n! = Ω(nlogn)', draw([])]];
    return { w: 690, h: 270, f: F };
  },
  lsd() {
    const a = [329, 457, 657, 839, 436, 720, 355], cols = [a], F = [];
    for (let d = 0; d < 3; d++) { const p = 10 ** d; cols.push([...cols[d]].sort((x, y) => Math.floor(x / p) % 10 - Math.floor(y / p) % 10)); }
    const H = ['입력', '1의 자리로', '10의 자리로', '100의 자리로'];
    const draw = (k) => cols.slice(0, k + 1).map((c, q) => { const x = 70 + q * 140; return T(x, 18, H[q], { b: 1, c: q == k ? C.cor : C.hi }) + c.map((v, i) => T(x, 48 + i * 28, [...String(v)].map((ch, j) => q && j == 3 - q ? `<tspan fill="${C.cor}" font-weight="700">${ch}</tspan>` : ch).join(''), { raw: 1, fs: 17 })).join(''); }).join('');
    F.push(['입력 7개', draw(0)]);
    F.push(['1의 자리 기준으로 (안정하게) 정렬', draw(1)]);
    F.push(['10의 자리 기준으로. 같은 숫자는 앞 단계 순서 그대로', draw(2)]);
    F.push(['100의 자리 기준으로 → 정렬 끝', draw(3)]);
    return { w: 580, h: 240, f: F };
  },
  external() {
    const F = [], x0 = 20;
    const draw = (n, k) => { const sz = 540 / n; let b = ''; for (let i = 0; i < n; i++) b += `<rect x="${x0 + i * sz}" y="20" width="${Math.max(sz - 2, 1)}" height="30" rx="3" fill="${k ? C.sky : C.peach}"/>`; return b + T(x0, 72, n == 1 ? '정렬된 파일 1개!' : `런 ${n}개 (각 ${64 / n}GB)`, { a: 'start', b: 1, c: n == 1 ? C.cor : C.ink }); };
    F.push(['64GB 를 메모리 1GB 씩 읽어 정렬 → 런 64개 (pass 1)', draw(64, 0)]);
    for (let n = 32, k = 1; n >= 1; n /= 2, k++) F.push([`${k}번째 합병: 2개씩 합쳐서 ${n}개 (pass ${k + 1})`, draw(n, k)]);
    F.push(['합병 6번 + 런 만들기 1번 = 7 pass', draw(1, 6)]);
    return { w: 580, h: 90, f: F };
  },
  loser() {
    const runs = [[12, 20], [5, 18], [9, 25], [3, 15]], k = 4, ptr = [0, 0, 0, 0], out = [], F = [];
    const val = s => ptr[s] < runs[s].length ? runs[s][ptr[s]] : INF;
    let tree = Array(k), win = Array(2 * k);
    const build = () => { for (let s = 0; s < k; s++) win[s + k] = s; for (let p = k - 1; p >= 1; p--) { const l = win[2 * p], r = win[2 * p + 1]; win[p] = val(l) <= val(r) ? l : r; tree[p] = val(l) <= val(r) ? r : l; } tree[0] = win[1]; };
    const pos = { 1: [300, 60], 2: [180, 124], 3: [420, 124] }, lx = [120, 240, 360, 480];
    const draw = (hl = []) => { let b = Ln(300, 60, 180, 124, { k: 'hi' }) + Ln(300, 60, 420, 124, { k: 'hi' }) + [0, 1].map(i => Ln(180, 124, lx[i], 190, { k: 'hi' })).join('') + [2, 3].map(i => Ln(420, 124, lx[i], 190, { k: 'hi' })).join(''); [1, 2, 3].forEach(p => { const [x, y] = pos[p]; b += B(x - 46, y - 18, 92, 36, `${fmt(val(tree[p]))} 패자`, { f: hl.includes(p) ? C.peach : C.pink, b: 1, fs: 14 }); }); runs.forEach((r, s) => b += B(lx[s] - 48, 190, 96, 34, `run${s}: ${fmt(val(s))}`, { f: hl.includes('r' + s) ? C.peach : C.soft, fs: 13, b: hl.includes('r' + s) })); b += B(30, 18, 120, 36, `tree[0] = ${fmt(val(tree[0]))}`, { f: C.peach, b: 1, fs: 14 }) + T(380, 248, `출력: ${out.join(', ')}`, { b: 1, c: C.cor, a: 'start' }) + T(30, 248, '각 런 남은 값: ' + runs.map((r, s) => r.slice(ptr[s]).join('·') || '없음').join(' | '), { a: 'start', fs: 12, c: C.mute }); return b; };
    build(); F.push(['네 런의 첫 값으로 경기. 작은 값이 이기고 진 값이 노드에 남음', draw([1, 2, 3])]);
    for (let t = 0; t < 4; t++) { const w = tree[0]; out.push(val(w)); ptr[w]++; F.push([`승자 ${out[out.length - 1]} 출력 → run${w} 의 다음 값 ${fmt(val(w))} 이 들어옴`, draw(['r' + w])]); build(); const path = [((w + k) >> 1), ((w + k) >> 2)].filter(p => p >= 1); F.push([`run${w} 에서 루트까지만 다시 경기 (O(logk)) → 새 승자 ${fmt(val(tree[0]))}`, draw(path)]); }
    return { w: 600, h: 262, f: F };
  },
};
