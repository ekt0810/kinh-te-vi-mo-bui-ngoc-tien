import { questions, problems } from './exam-data.js';

const host = document.querySelector('#attempt');
const storageKey = 'microeconomics.practice.v1';
const blank = () => ({phase:'ready', choices:{}, writing:{}, marks:{}});
let state = blank();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && ['doing','review'].includes(saved.phase) && saved.choices && saved.writing && saved.marks) state = saved;
} catch { /* The exam also works with storage disabled. */ }
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Keep the active attempt. */ }
}
function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}
function button(text, action, className) {
  const node = element('button',text,className);
  node.type = 'button';
  node.addEventListener('click',action);
  return node;
}
const isReview = () => state.phase === 'review';
const correct = q => state.choices[q.id] === q.answer[0];
const format = new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2});
function showScore() {
  const right = questions.filter(correct).length;
  const written = problems.reduce((total,p,i) => total + p.steps.reduce((sum,[points],j)=>sum+(state.marks[i+'-'+j] ? points : 0),0),0);
  const score = right*2/questions.length + written;
  const result = document.querySelector('#score');
  result.replaceChildren(element('p',format.format(score)+'/10 · '+(score>6?'Đã vượt mục tiêu 6 điểm':score===6?'Đạt 6 điểm, hoàn thành mục tiêu':'Đang dưới mục tiêu 6 điểm'),'summary'),
    element('p','Trắc nghiệm đúng '+right+'/'+questions.length+' ('+format.format(right*2/questions.length)+'/2 điểm). Tự luận tự chấm '+format.format(written)+'/8 điểm.'),
    element('p','Điểm tự luận cập nhật khi Tiên đánh dấu từng bước làm đúng ở bên dưới.'));
  document.querySelector('#last-result').textContent='Bài luyện hiện tại đạt '+format.format(score)+'/10, gồm cả điểm tự luận Tiên tự đối chiếu.';
}
function choiceCard(q,i) {
  const panel=element('div',undefined,'sheet');
  const group=element('fieldset');
  group.append(element('legend',(i+1)+'. '+q.question));
  for (const op of q.options) {
    const label=element('label',undefined,'pick');
    const input=element('input');
    input.type='radio'; input.name=q.id; input.value=op.value;
    input.checked=state.choices[q.id]===op.value; input.disabled=isReview();
    input.onchange=()=>{state.choices[q.id]=op.value;persist();};
    label.append(input,element('span',op.value+'. '+op.label)); group.append(label);
  }
  panel.append(group);
  if(isReview()){
    const status=correct(q)?'Đúng. ':state.choices[q.id]?'Chưa đúng. ':'Bỏ trống. ';
    panel.append(element('p',status+'Đáp án '+q.answer[0]+'. '+q.analysis,'answer'));
  }
  return panel;
}
function writtenCard(p,i) {
  const panel=element('div',undefined,'sheet');
  const group=element('fieldset'); group.append(element('legend',p.title),element('p',p.prompt));
  const notes=element('textarea');notes.value=state.writing[i]||''; notes.readOnly=isReview();
  notes.setAttribute('aria-label','Lời giải bài '+(i+1));notes.placeholder='Ghi công thức, thay số và kết luận. Tiên cũng có thể làm trên giấy.';
  notes.oninput=()=>{state.writing[i]=notes.value;persist();};group.append(notes);
  if(isReview()) {
    group.append(element('p','Đối chiếu bài làm và đánh dấu từng bước đúng.'));
    p.steps.forEach(([points,solution],j)=>{
      const key=i+'-'+j, label=element('label',undefined,'pick'), box=element('input');
      box.type='checkbox';box.checked=!!state.marks[key];
      box.onchange=()=>{state.marks[key]=box.checked;persist();showScore();};
      label.append(box,element('span','+'+format.format(points)+' điểm · '+solution));group.append(label);
    });
    const link=element('a','Ôn lại cách giải trong lớp →');link.href='lop-hoc.html#scene-'+p.lesson;group.append(link);
  }
  panel.append(group);
  return panel;
}
function begin(){
  state=blank();state.phase='doing';persist();
  document.querySelector('#last-result').textContent='Bài thi thử đang làm.';
  render();
}
function render(){
  host.replaceChildren();
  if(state.phase==='ready'){host.append(button('Bắt đầu thi thử',begin));return;}
  if(isReview()){
    const result=element('div',undefined,'result');result.id='score';result.setAttribute('aria-live','polite');
    host.append(result);showScore();
  }
  host.append(element('h3','Trắc nghiệm · 2 điểm'),...questions.map(choiceCard),
    element('h3','Tự luận · 8 điểm'),...problems.map(writtenCard));
  if(isReview()){
    host.append(element('p','Tiên đã thử sức với cả trắc nghiệm lẫn tự luận rồi. Chúc bạn thi tốt, bình tĩnh viết từng bước như lúc ôn nhé!', 'lesson-note'));
    host.append(button('Làm lại đề từ đầu',()=>{if(confirm('Bắt đầu lượt mới và xóa câu trả lời của lượt này?')){begin();host.scrollIntoView();}},'secondary'));
  } else {
    host.append(button('Nộp bài và mở hướng dẫn tự chấm',()=>{
      const skipped=questions.filter(q=>!state.choices[q.id]).length;
      if(skipped && !confirm('Còn '+skipped+' câu trắc nghiệm bỏ trống. Tiên muốn nộp bài ngay?'))return;
      state.phase='review';persist();render();host.scrollIntoView();
    }));
  }
}
render();
