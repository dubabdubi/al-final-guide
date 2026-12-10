// 섹션 MP3(audio/섹션id.mp3)를 차례로 재생하면서
// ① 지금 읽는 문단을 화면 가운데로 따라가고 ② 그 카드의 알고리즘 애니메이션을 읽는 속도에 맞춰 넘긴다.
const secs = [...document.querySelectorAll('section')];
const names = secs.map(s => s.querySelector('h2').textContent);
const au = document.getElementById('audio'), $ = id => document.getElementById(id);
let cur = -1, curBlock = null, curCard = null;

// ── 애니메이션 플레이어 ──
const anims = [...document.querySelectorAll('.anim')].map(el => {
  const d = ANIM[el.dataset.a]();
  el.innerHTML = '<div class="stage"></div><div class="ctl"><button class="ap" title="자동 재생/멈춤">⏸</button><button class="ab" title="이전 단계">◀</button><button class="af" title="다음 단계">▶</button><span class="n"></span><span class="cap"></span></div>';
  const A = { el, d, i: 0, timer: null, stage: el.querySelector('.stage') };
  A.show = i => { A.i = (i + d.f.length) % d.f.length; const [cap, body] = d.f[A.i]; A.stage.innerHTML = SVG(d.w, d.h, body); A.stage.classList.remove('pop'); void A.stage.offsetWidth; A.stage.classList.add('pop'); el.querySelector('.cap').textContent = cap; el.querySelector('.n').textContent = `${A.i + 1}/${d.f.length}`; };
  A.stop = () => { clearInterval(A.timer); A.timer = null; el.querySelector('.ap').textContent = '▶▶'; };
  A.play = (sec = 1.6, loop = true) => { A.stop(); el.querySelector('.ap').textContent = '⏸'; A.timer = setInterval(() => { if (!loop && A.i == d.f.length - 1) return A.stop(); A.show(A.i + 1); }, sec * 1000); };
  el.querySelector('.ap').onclick = () => (A.timer ? A.stop() : A.play());
  el.querySelector('.ab').onclick = () => { A.stop(); A.show(A.i - 1); };
  el.querySelector('.af').onclick = () => { A.stop(); A.show(A.i + 1); };
  A.show(0);
  el.A = A; return A;
});
// 음성을 안 틀 때는 화면에 보이는 애니메이션이 GIF 처럼 돌아감
const io = new IntersectionObserver(es => es.forEach(e => { if (!au.paused) return; e.isIntersecting ? e.target.A.play() : e.target.A.stop(); }), { threshold: .4 });
anims.forEach(A => io.observe(A.el));

// ── 문단 목록 (audio/make.py 와 같은 순서: 표 밖의 h2·h3·p) ──
const blocks = secs.map(s => [...s.querySelectorAll('h2, h3, p')].filter(e => !e.closest('table')));

$('chips').innerHTML = secs.map((s, i) => `<a class="chip" href="#${s.id}">${names[i]}</a>`).join('');
secs.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'say'; b.textContent = '▶ 듣기';
  b.onclick = () => (i === cur ? toggle() : play(i));
  s.querySelector('h2').after(b);
});

function play(i, at = 0) {
  if (i < 0 || i >= secs.length) return stop();
  cur = i; curBlock = null;
  au.src = `audio/${secs[i].id}.mp3`;
  au.playbackRate = +$('pRate').value;
  if (at) au.addEventListener('loadedmetadata', () => { au.currentTime = at; }, { once: true });
  au.play();
  $('pName').textContent = names[i];
}
function toggle() { if (cur < 0) return play(0); au.paused ? au.play() : au.pause(); }
function stop() { au.pause(); cur = -1; mark(null); $('pName').textContent = '처음부터 듣기'; draw(); }
function draw() {
  const on = !au.paused;
  $('pPlay').textContent = on ? '⏸' : '▶';
  document.querySelectorAll('.say').forEach((b, i) => { b.classList.toggle('on', i === cur && on); b.textContent = i === cur && on ? '⏸ 멈춤' : '▶ 듣기'; });
}
function mark(el) {
  document.querySelectorAll('.reading').forEach(e => e.classList.remove('reading'));
  if (el) { el.classList.add('reading'); const c = el.closest('.card'); if (c) c.classList.add('reading'); }
}
// 지금 읽는 문단 → 가운데로, 새 카드에 들어가면 애니메이션을 읽는 시간에 맞춰 처음부터
function follow() {
  if (cur < 0 || typeof TIMES == 'undefined') return;
  const ts = TIMES[secs[cur].id], bl = blocks[cur], t = au.currentTime;
  let k = 0; while (k + 1 < ts.length && ts[k + 1] <= t + 0.05) k++;
  const el = bl[k]; if (!el || el === curBlock) return;
  curBlock = el; mark(el);
  const card = el.closest('.card');
  const target = card && card.offsetHeight < innerHeight * 0.8 ? card : el;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (card !== curCard) {
    if (curCard && curCard.querySelector('.anim')) curCard.querySelector('.anim').A.stop();
    curCard = card;
    const an = card && card.querySelector('.anim');
    if (an) {
      let last = k; while (last + 1 < bl.length && bl[last + 1].closest('.card') === card) last++;
      const end = last + 1 < ts.length ? ts[last + 1] : au.duration || t + 20;
      const A = an.A, sec = Math.min(3, Math.max(0.8, (end - t) / au.playbackRate / A.d.f.length));
      A.show(0); A.play(sec, false);
    }
  }
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

au.onplay = () => { anims.forEach(A => { if (A.el.closest('.card') !== curCard) A.stop(); }); draw(); };
au.onpause = draw;
au.onended = () => play(cur + 1);
au.ontimeupdate = () => { follow(); if (au.duration) { $('pBar').value = au.currentTime / au.duration * 1000; $('pTime').textContent = `${mmss(au.currentTime)} / ${mmss(au.duration)}`; } };
$('pBar').oninput = () => { if (au.duration) { au.currentTime = $('pBar').value / 1000 * au.duration; curCard = null; } };
$('pPlay').onclick = toggle;
$('pPrev').onclick = () => play(Math.max(cur - 1, 0));
$('pNext').onclick = () => play(cur + 1);
$('pRate').onchange = () => { au.playbackRate = +$('pRate').value; localStorage.setItem('al-guide-rate', $('pRate').value); };
if (localStorage.getItem('al-guide-rate')) $('pRate').value = localStorage.getItem('al-guide-rate');
document.addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); } });
// 문단을 두 번 누르면 거기서부터 읽기
document.addEventListener('dblclick', e => { const p = e.target.closest('h2, h3, p'); if (!p || typeof TIMES == 'undefined') return; secs.forEach((s, i) => { const k = blocks[i].indexOf(p); if (k >= 0) { curCard = null; if (i === cur) { au.currentTime = TIMES[s.id][k]; au.play(); } else play(i, TIMES[s.id][k]); } }); });
