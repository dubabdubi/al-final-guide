// 섹션별 MP3(audio/섹션id.mp3)를 차례로 재생. 일시정지하면 그 자리에서 이어 듣기.
const secs = [...document.querySelectorAll('section')];
const names = secs.map(s => s.querySelector('h2').textContent);
const au = document.getElementById('audio'), $ = id => document.getElementById(id);
let cur = -1;

$('chips').innerHTML = secs.map((s, i) => `<a class="chip" href="#${s.id}">${names[i]}</a>`).join('');
secs.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'say'; b.textContent = '▶ 듣기';
  b.onclick = () => (i === cur ? toggle() : play(i));
  s.querySelector('h2').after(b);
});

function play(i) {
  if (i < 0 || i >= secs.length) return stop();
  cur = i;
  au.src = `audio/${secs[i].id}.mp3`;
  au.playbackRate = +$('pRate').value;
  au.play();
  $('pName').textContent = names[i];
  secs[i].scrollIntoView({ behavior: 'smooth' });
}
function toggle() {
  if (cur < 0) return play(0);
  au.paused ? au.play() : au.pause();
}
function stop() { au.pause(); cur = -1; $('pName').textContent = '처음부터 듣기'; draw(); }
function draw() {
  const on = !au.paused;
  $('pPlay').textContent = on ? '⏸' : '▶';
  document.querySelectorAll('.say').forEach((b, i) => { b.classList.toggle('on', i === cur && on); b.textContent = i === cur && on ? '⏸ 멈춤' : '▶ 듣기'; });
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

au.onplay = au.onpause = draw;
au.onended = () => play(cur + 1);                       // 다음 섹션으로 이어서
au.ontimeupdate = () => { if (au.duration) { $('pBar').value = au.currentTime / au.duration * 1000; $('pTime').textContent = `${mmss(au.currentTime)} / ${mmss(au.duration)}`; } };
$('pBar').oninput = () => { if (au.duration) au.currentTime = $('pBar').value / 1000 * au.duration; };
$('pPlay').onclick = toggle;
$('pPrev').onclick = () => play(Math.max(cur - 1, 0));
$('pNext').onclick = () => play(cur + 1);
$('pRate').onchange = () => { au.playbackRate = +$('pRate').value; localStorage.setItem('al-guide-rate', $('pRate').value); };
if (localStorage.getItem('al-guide-rate')) $('pRate').value = localStorage.getItem('al-guide-rate');
document.addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); } });  // 스페이스바 = 일시정지/재생
