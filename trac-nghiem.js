import { sets } from './trac-nghiem-data.js';

const form = document.querySelector('#paper');
const report = document.querySelector('#report');
const memory = new Map();
let paper, entries, state;
const storageKey = () => 'microeconomics.mcq.v1.' + paper;
const number = new Intl.NumberFormat('vi-VN', {maximumFractionDigits:2});
function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text != null) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function fresh() { return {answers:{}, graded:false}; }
function save() {
  memory.set(paper, state);
  try { localStorage.setItem(storageKey(), JSON.stringify(state)); } catch { /* Keep the active session. */ }
}
function read() {
  if (memory.has(paper)) return memory.get(paper);
  try {
    const value = JSON.parse(localStorage.getItem(storageKey()));
    if (value && value.answers && typeof value.answers === 'object' && typeof value.graded === 'boolean') return value;
  } catch { /* Use an empty form when storage is unavailable. */ }
  return fresh();
}
function drawResult() {
  const counts = Array(6).fill(0);
  entries.forEach(([chapter,,,correct], i) => {
    if (correct === state.answers[i]) counts[chapter-1]++;
  });
  const total = counts.reduce((a,b) => a+b,0);
  report.className = 'practice-score';
  const heading = node('h3', 'Đề '+paper+' · '+number.format(10*total/entries.length)+'/10');
  heading.tabIndex = -1;
  report.append(heading,node('p', 'Đúng '+total+'/'+entries.length+' câu. '+(total>=11?'Đã đạt mục tiêu 6 điểm của đề luyện.':'Cần thêm '+(11-total)+' câu đúng để đạt mục tiêu 6 điểm của đề luyện.')));
  const list = node('ul');
  counts.forEach((score,i) => {
    const item = node('li');
    const link = node('a','Chương '+(i+1)+' · '+score+'/3 câu đúng');
    link.href = 'quan-tri.html#c'+(i+1);
    item.append(link);list.append(item);
  });
  report.append(list,node('p','Mở chương còn ít câu đúng, rồi đối chiếu lời giải dưới từng câu trước khi làm đề tiếp theo.'));
  report.append(node('p', paper === 'A'
    ? 'Tiên đã ngồi làm trọn một đề rồi. Giờ chọn một câu còn lấn cấn để gỡ trước nhé. Mình cổ vũ bạn!'
    : 'Chúc Tiên thi tốt nhé! Gặp câu quen, cứ tin vào những bước bạn đã tự tay làm trong tuần qua.', 'lesson-note'));
}
function updateProgress() {
  const answered = form.querySelectorAll('input:checked').length;
  document.querySelector('.paper-progress').hidden = state.graded;
  document.querySelector('#answered-text').textContent = 'Đã trả lời ' + answered + '/' + entries.length + ' câu';
  document.querySelector('#answered-progress').value = answered;
}
function draw() {
  report.className = ''; report.replaceChildren(); form.replaceChildren();
  document.querySelector('#paper-title').textContent = 'Đề '+paper+' · 18 câu';
  for (const link of document.querySelectorAll('.exam-links a')) {
    if (link.hash === '#'+paper) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (state.graded) drawResult();
  entries.forEach(([chapter,question,options,correct,why],i) => {
    const box = node('fieldset',null,'sheet');
    box.append(node('legend',(i+1)+'. '+question));
    options.forEach((text,j) => {
      const radio = node('input');
      radio.type='radio'; radio.name='q'+i; radio.value=j; radio.required=true;
      radio.checked=state.answers[i]===j; radio.disabled=state.graded;
      const label=node('label',null,'pick');
      label.append(radio,node('span',String.fromCharCode(65+j)+'. '+text));box.append(label);
    });
    if (state.graded) {
      const detail=node('p',null,'mcq-explain');
      detail.append(node('b',(state.answers[i]===correct?'Đúng. ':'Cần sửa. ')+'Đáp án '+String.fromCharCode(65+correct)+'. '),why+' ');
      const link=node('a','Ôn chương '+chapter);link.href='quan-tri.html#c'+chapter;
      detail.append(link);box.append(detail);
    }
    form.append(box);
  });
  const action=node('button',state.graded?'Làm lại đề '+paper:'Chấm đề '+paper);
  action.type=state.graded?'button':'submit';
  if (state.graded) action.addEventListener('click',()=>{state=fresh();save();draw();document.querySelector('#paper-title').scrollIntoView()});
  form.append(action);
  updateProgress();
}
form.addEventListener('change',event=>{
  const input=event.target;
  if (input.type==='radio' && !state.graded) {
    state.answers[Number(input.name.slice(1))]=Number(input.value);
    save();
    updateProgress();
  }
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  state.graded=true;save();draw();report.querySelector('h3').focus();
});
function selectPaper() {
  paper=location.hash==='#B'?'B':'A';
  entries=sets[paper];state=read();draw();
}
window.addEventListener('hashchange',selectPaper);
selectPaper();
