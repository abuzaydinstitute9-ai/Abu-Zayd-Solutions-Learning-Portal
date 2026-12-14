// Course-style layout: dashboard cards and a topic-by-topic module view.
(() => {
const TOPICS = ['Overview', 'Reading assignment', 'Presentation', 'Assignment activity', 'Self-quiz', 'Conclusion'];
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const page = document.body.dataset.page, id = +document.body.dataset.module;
// Topic progress has its own key so app.js saves cannot overwrite it.
let topics = {};
try { topics = JSON.parse(localStorage.getItem('azsDone')) || {}; } catch (e) {}
const doneFor = n => topics[n] ??= [];
const keep = () => { try { localStorage.setItem('azsDone', JSON.stringify(topics)); } catch (e) {} };
document.querySelector('#clear')?.addEventListener('click', () => { try { localStorage.removeItem('azsDone'); } catch (e) {} });

if (page === 'dashboard' || page === 'modules') {
  const cards = MODULES.map(m => { const n = doneFor(m.n).length;
    return `<a class="card" href="module-${m.n}.html"><div class="banner"></div><div><b>Module ${m.n}: ${esc(m.t)}</b><progress max="6" value="${n}"></progress>${n}/6 topics completed ${n === 6 ? '✔' : ''}</div></a>`; }).join('');
  document.querySelector('main').innerHTML = `<div class="banner"><h1>Academic Writing and Research Training</h1></div>
  <section><h2>Announcements</h2><p class="note"><b>Welcome!</b> Open a module and work through its six topics. Class dates and assignment deadlines are to be announced.</p></section>
  <section><h2>Course modules</h2><div class="cards">${cards}</div></section>`;
}
if (!id) return;

const main = document.querySelector('main'), find = s => main.querySelector(s);
const [title, intro, jump, status] = main.children;
const goals = status.nextElementSibling;
const views = TOPICS.map(() => el('div', 'topic'));
views[0].append(intro, goals);
['#read', '#slides', '#task', '#quiz'].forEach((s, i) => views[i + 1].append(find(s)));
const summary = [...views[1].querySelectorAll('.sec')].find(s => /summary|recap/i.test(s.firstChild.textContent));
views[5].append(el('h2', '', 'Conclusion'));
if (summary) { const copy = summary.cloneNode(true); copy.open = true; views[5].append(copy); }
jump.remove();

const side = el('aside', ''), body = el('div', ''), layout = el('div', 'lms'), arrows = el('p', 'arrows');
const back = el('button', '', '‹ Previous'), next = el('button', '', 'Next ›');
arrows.append(back, next); body.append(...views, arrows); layout.append(side, body); main.append(layout);
let current = 0;
const draw = () => {
  const done = doneFor(id);
  side.replaceChildren(el('p', '', `<progress max="6" value="${done.length}"></progress>${done.length}/6 completed`),
    ...TOPICS.map((t, i) => { const b = el('button', '', `${done.includes(i) ? '✔ ' : ''}${t}${i === 3 || i === 4 ? '<small>Due: to be announced</small>' : ''}`);
      if (i === current) b.setAttribute('aria-current', 'step'); b.onclick = () => show(i); return b; }));
};
const complete = i => { const done = doneFor(id); if (!done.includes(i)) { done.push(i); keep(); } draw(); };
const show = i => {
  current = i; views.forEach((v, k) => v.hidden = k !== i);
  back.disabled = i === 0; next.disabled = i === 5;
  if (i === 0 || i === 5) complete(i); else draw();
};
back.onclick = () => show(current - 1); next.onclick = () => show(current + 1);
main.addEventListener('click', e => setTimeout(() => {
  if (rec(load(), id).seen.length >= MODULES[id - 1].s) complete(1);
  if (e.target.id === 'next' && /(\d+) of \1$/.test(find('#count').textContent)) complete(2);
  if (e.target.id === 'submit') complete(3);
}, 50));
find('#qf').addEventListener('submit', () => { if (!find('#result').textContent.startsWith('Answer every')) complete(4); });
show(0);
})();
