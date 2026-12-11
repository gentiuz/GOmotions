// Header state and card light. Everything else that moves is CSS.
const header = document.querySelector('.site-header');
if (header) {
  const mark = document.createElement('i');
  mark.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
  document.body.prepend(mark);
  new IntersectionObserver(([entry]) => header.toggleAttribute('data-scrolled', !entry!.isIntersecting)).observe(mark);
}
document.querySelectorAll<HTMLElement>('.card').forEach((card) =>
  card.addEventListener('pointermove', (event) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - box.left}px`);
    card.style.setProperty('--my', `${event.clientY - box.top}px`);
  }),
);
