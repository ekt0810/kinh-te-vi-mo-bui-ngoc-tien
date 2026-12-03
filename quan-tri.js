const units = [...document.querySelectorAll('.unit')];
const links = [...document.querySelectorAll('.unit-nav a')];

function showUnit() {
  const selected = units.find(unit => '#' + unit.id === location.hash) || units[0];
  for (const unit of units) {
    unit.hidden = unit !== selected;
    if (unit.hidden) unit.querySelector('video').pause();
  }
  for (const link of links) {
    if (link.hash === '#' + selected.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (location.hash === '#' + selected.id) {
    selected.querySelector('h2').focus({preventScroll:true});
    selected.scrollIntoView();
  }
}

window.addEventListener('hashchange', showUnit);
showUnit();
