import { all } from './utils.js';

let ventures = document.querySelector('.ventures');
if (ventures) {
  let measure = document.createElement('div');
  measure.className = 'measure';
  measure.setAttribute('role', 'group');
  measure.setAttribute('aria-label', 'Impact Investing in Practice');
  ['Social return', 'Financial return'].forEach(name => {
    let button = document.createElement('button');
    let key = name.split(' ')[0].toLowerCase();
    button.type = 'button';
    button.textContent = name;
    button.setAttribute('aria-pressed', key === 'social');
    button.addEventListener('click', () => {
      ventures.setAttribute('data-measure', key);
      all('button', measure).forEach(b => b.setAttribute('aria-pressed', b === button));
    });
    measure.appendChild(button);
  });
  ventures.classList.add('has-measure');
  ventures.parentNode.insertBefore(measure, ventures);
}
