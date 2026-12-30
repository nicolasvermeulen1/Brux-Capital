import { all } from './utils.js';
import { countUp } from './reveal.js';

all('[data-tabs]').forEach((group, g) => {
  let items = Array.from(group.children).filter(el => el.id);
  let list = document.createElement('div');
  let tabs = [];
  list.className = 'tabs';
  list.setAttribute('role', 'tablist');

  function select(index, focus) {
    tabs.forEach((tab, i) => {
      let on = i === index;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      items[i].hidden = !on;
      items[i].classList.remove('is-new');
    });
    let pic = items[index].querySelector('.pic');
    if (focus !== undefined) {
      pic.classList.remove('is-in');
      void pic.offsetWidth;
      pic.classList.add('is-in');
      items[index].classList.add('is-new');
      all('[data-count]', items[index]).forEach(countUp);
    }
    if (focus) tabs[index].focus();
  }

  items.forEach((item, i) => {
    let tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.id = 'tab-' + g + '-' + i;
    tab.textContent = item.querySelector('h3, h4').textContent;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', item.id);
    item.classList.add('tab-panel');
    item.setAttribute('role', 'tabpanel');
    item.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => select(i, false));
    tabs.push(tab);
    list.appendChild(tab);
  });
  list.addEventListener('keydown', e => {
    let step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    let now = tabs.indexOf(document.activeElement);
    select((now + step + tabs.length) % tabs.length, true);
  });
  group.insertBefore(list, items[0]);
  group.classList.add('is-ready');
  select(0);
});
