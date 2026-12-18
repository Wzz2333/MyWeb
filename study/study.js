const article = document.querySelector('#mcu');
const emptyCourse = document.querySelector('#empty');
const courseLinks = [...document.querySelectorAll('[data-course]')];
const questionList = document.querySelector('#questions');
const study = document.querySelector('#study');
const recall = document.querySelector('#recall');
const practice = document.querySelector('#practice');
const answer = document.querySelector('#answer');
const memory = document.querySelector('#memory');
const reveal = document.querySelector('#reveal');
const hint = document.querySelector('#hint');

function showCourse() {
  const course = courseLinks.find(link => link.hash === location.hash) ?? courseLinks[0];
  const hasQuestion = course.dataset.course === 'mcu';
  for (const link of courseLinks) {
    link.classList.toggle('selected', link === course);
    if (link === course) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const matching = location.hash === '#match' || location.hash === '#headers';
  document.querySelector('#topics').hidden = !hasQuestion;
  document.querySelector('#match').hidden = !matching;
  const clearing = location.hash === '#clear';
  document.querySelector('#clear').hidden = !clearing;
  const led = location.hash === '#led'; document.querySelector('#led').hidden = !led;
  const extra = ['matrix','lcd'].some(id=>location.hash==='#'+id); for(const id of ['matrix','lcd']) document.getElementById(id).hidden=location.hash!=='#'+id;
  article.hidden = extra || led || !hasQuestion || matching || clearing;
  for (const link of document.querySelectorAll('#topics a')) {
    link.classList.toggle('active', link.hash === (matching || clearing || led || extra ? location.hash : '#mcu'));
  }
  questionList.hidden = !hasQuestion;
  emptyCourse.hidden = hasQuestion;
  document.querySelector('#exam-date').hidden = course.dataset.course !== 'radio';
  if (!hasQuestion) document.querySelector('#empty-title').textContent = course.firstElementChild.textContent;
}

function setReveal(visible) {
  answer.hidden = !visible;
  reveal.setAttribute('aria-expanded', String(visible));
  reveal.textContent = visible ? '遮住答案' : '展开答案';
}

function setPractice(enabled) {
  practice.hidden = !enabled;
  memory.hidden = enabled;
  hint.open = false;
  study.classList.toggle('active', !enabled);
  recall.classList.toggle('active', enabled);
  study.setAttribute('aria-pressed', String(!enabled));
  recall.setAttribute('aria-pressed', String(enabled));
  setReveal(!enabled);
}

const checks = [...document.querySelectorAll('#checks input')];
const progress = document.querySelector('#progress');
const count = document.querySelector('#count');
const reset = document.querySelector('#reset');
const storageKey = 'mcu-final-review:at89s52-minimum:v1';

function updateProgress() {
  const checked = checks.filter(check => check.checked).map(check => check.value);
  progress.value = checked.length;
  count.value = checked.length + ' / ' + checks.length;
  reset.disabled = !checked.length;
  try { localStorage.setItem(storageKey, JSON.stringify(checked)); } catch {}
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    for (const check of checks) check.checked = saved.includes(check.value);
  }
} catch {}
document.querySelector('#checks').addEventListener('change', updateProgress);
reset.addEventListener('click', () => {
  for (const check of checks) check.checked = false;
  updateProgress();
  checks[0].focus();
});
study.addEventListener('click', () => setPractice(false));
recall.addEventListener('click', () => setPractice(true));
reveal.addEventListener('click', () => setReveal(answer.hidden));
window.addEventListener('hashchange', showCourse);
updateProgress();
showCourse();
