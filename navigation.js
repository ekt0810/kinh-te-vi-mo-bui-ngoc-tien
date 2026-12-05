const menuButton = document.querySelector('.menu-toggle');
const classNav = document.getElementById('class-nav');
const compact = window.matchMedia('(max-width: 740px)');

function showMenu(open) {
  menuButton.hidden = !compact.matches;
  menuButton.setAttribute('aria-expanded', String(compact.matches && open));
  classNav.hidden = compact.matches && !open;
}

menuButton.addEventListener('click', () => showMenu(classNav.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !classNav.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});
compact.addEventListener('change', () => showMenu(false));
window.addEventListener('pageshow', event => {
  if (event.persisted) showMenu(false);
});
showMenu(false);
