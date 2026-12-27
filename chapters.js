// Closes the list of chapters after a choice and marks the chapter that is on the screen.
const list = document.querySelector('#chapters');
const links = new Map([...list.querySelectorAll('a')].map((link) => [link.hash.slice(1), link]));

list.addEventListener('click', ({ target }) => {
  if (target.closest('a') && list.matches(':popover-open')) list.hidePopover();
});

const middle = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) links.get(target.id).setAttribute('aria-current', 'true');
    else links.get(target.id).removeAttribute('aria-current');
  }
}, { rootMargin: '-50% 0% -50% 0%' });
for (const id of links.keys()) middle.observe(document.getElementById(id));
