const video = document.querySelector('#recap-player');
const marks = [...document.querySelectorAll('.timestamps [data-start]')];
let pending = null;

function highlight() {
  let current = marks[0];
  for (const mark of marks) {
    if (Number(mark.dataset.start) <= video.currentTime) current = mark;
  }
  for (const mark of marks) {
    if (mark === current) mark.setAttribute('aria-current', 'time');
    else mark.removeAttribute('aria-current');
  }
}
function seek(mark) {
  if (video.readyState < 1) pending = mark;
  else video.currentTime = Number(mark.dataset.start);
}
function fromLocation() {
  const mark = marks.find(item => '#' + item.dataset.slug === location.hash);
  if (mark) seek(mark);
}
video.addEventListener('loadedmetadata', () => {
  if (pending) { seek(pending); pending = null; }
});
video.addEventListener('timeupdate', highlight);
video.addEventListener('seeked', highlight);
for (const mark of marks) {
  mark.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    seek(mark);
    history.replaceState(null, '', '#' + mark.dataset.slug);
    video.play().catch(() => { /* Native controls remain available for playback. */ });
    if (matchMedia('(max-width: 650px)').matches) video.scrollIntoView({block:'center'});
  });
}
window.addEventListener('hashchange', fromLocation);
highlight();
fromLocation();
