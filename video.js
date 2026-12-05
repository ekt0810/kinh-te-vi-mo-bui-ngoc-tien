const section = document.querySelector('#video');
const player = document.querySelector('#lesson-video');
const choices = [...section.querySelectorAll('[data-clip]')];
const practice = document.querySelector('#clip-practice');
const file = document.querySelector('#clip-file');
const note = document.querySelector('#clip-note');
let active = choices[0];

player.addEventListener('ended', () => {
  if (player.ended) note.textContent = active.dataset.note;
});
player.addEventListener('play', () => { note.textContent = ''; });

for (const choice of choices) {
  choice.href = '#video-' + choice.dataset.clip;
  choice.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (location.hash === choice.hash) section.scrollIntoView();
  });
}

function applySelection() {
  const choice = choices.find(item => item.hash === location.hash);
  if (!choice) return;
  if (choice !== active) {
    note.textContent = '';
    const base = 'media/' + choice.dataset.clip;
    const captionsOn = player.textTracks[0]?.mode !== 'disabled';
    player.pause();
    player.poster = base + '.jpg';
    player.src = base + '.mp4?giong=hm1';
    const track = document.createElement('track');
    track.kind = 'captions';
    track.srclang = 'vi';
    track.label = 'Tiếng Việt';
    track.src = base + '.vtt?giong=hm1';
    track.default = captionsOn;
    player.replaceChildren(track);
    player.setAttribute('aria-label', choice.querySelector('b').textContent);
    player.load();
    track.track.mode = captionsOn ? 'showing' : 'disabled';
    file.href = base + '.mp4?giong=hm1';
    practice.href = 'huong-dan-hoc.html#tu-luyen-' + choice.dataset.day;
    practice.textContent = 'Làm bài đổi số ngày ' + choice.dataset.day + ' →';
    active.removeAttribute('aria-current');
    choice.setAttribute('aria-current', 'true');
    active = choice;
  }
  section.focus({preventScroll: true});
  section.scrollIntoView();
}

window.addEventListener('hashchange', applySelection);
applySelection();
