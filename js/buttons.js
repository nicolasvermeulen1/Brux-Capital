import { all, calm } from './utils.js';

if (!calm && window.matchMedia('(hover: hover)').matches) {
  all('.btn').forEach(button => {
    button.addEventListener('mousemove', e => {
      let box = button.getBoundingClientRect();
      button.style.transform = 'translate(' + ((e.clientX - box.left - box.width / 2) * .16).toFixed(1) + 'px,' + ((e.clientY - box.top - box.height / 2) * .28).toFixed(1) + 'px)';
    });
    button.addEventListener('mouseleave', () => { button.style.transform = ''; });
  });
}
