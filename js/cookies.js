import { calm } from './utils.js';
import { t } from './i18n.js';

let GA_ID = 'G-V63X13K7FJ';
let CONSENT_KEY = 'brux_consent';
let CONSENT_DAYS = 182;

let memory = null;

function readChoice() {
  try {
    let saved = JSON.parse(localStorage.getItem(CONSENT_KEY));
    if (saved && Date.now() - saved.time < CONSENT_DAYS * 864e5) return saved.analytics;
  } catch (e) {}
  return memory;
}

function saveChoice(analytics) {
  memory = analytics;
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: analytics, time: Date.now() }));
  } catch (e) {}
}

function applyChoice(analytics) {
  window['ga-disable-' + GA_ID] = !analytics;
  if (!analytics) {
    document.cookie.split(';').forEach(cookie => {
      let name = cookie.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      let host = location.hostname.replace(/^www\./, '');
      ['', '; domain=' + location.hostname, '; domain=.' + host].forEach(domain => {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domain;
      });
    });
    return;
  }
  if (document.getElementById('ga-script')) return;
  let script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
}

let panel = document.createElement('div');
panel.className = 'cookies';
panel.setAttribute('role', 'dialog');
panel.setAttribute('aria-labelledby', 'cookies-title');
panel.innerHTML = `
  <h2 id="cookies-title">${t('cookieTitle')}</h2>
  <p>${t('cookieText')}</p>
  <div class="cookie-row">
    <div class="cookie-top"><span>${t('yourChoice')}</span><span>${t('alwaysOn')}</span></div>
    <details>
      <summary>${t('stored')}</summary>
      <dl>
        <dt>${t('name')}</dt><dd>brux_consent</dd>
        <dt>${t('provider')}</dt><dd>${t('thisSite')}</dd>
        <dt>${t('purpose')}</dt><dd>${t('remembers')}</dd>
        <dt>${t('lasts')}</dt><dd>${t('months')}</dd>
      </dl>
    </details>
  </div>
  <div class="cookie-row">
    <div class="cookie-top">
      <label for="analytics">${t('analytics')}</label>
      <span class="switch"><input type="checkbox" role="switch" id="analytics"><span></span></span>
    </div>
    <details>
      <summary>${t('stored')}</summary>
      <dl>
        <dt>${t('names')}</dt><dd>${t('both')}</dd>
        <dt>${t('provider')}</dt><dd>Google Analytics</dd>
        <dt>${t('purpose')}</dt><dd>${t('counts')}</dd>
        <dt>${t('lasts')}</dt><dd>${t('years')}</dd>
      </dl>
    </details>
  </div>
  <div class="cookie-actions">
    <button type="button" class="solid" data-choice="no">${t('reject')}</button>
    <button type="button" class="solid" data-choice="yes">${t('accept')}</button>
    <button type="button" data-choice="save">${t('save')}</button>
  </div>`;
let policy = document.querySelector('.footer-end a').cloneNode(true);
policy.removeAttribute('aria-current');
panel.appendChild(policy);
document.body.appendChild(panel);

let analyticsSwitch = panel.querySelector('#analytics');

panel.addEventListener('click', e => {
  let choice = e.target.getAttribute('data-choice');
  if (!choice) return;
  let analytics = choice === 'yes' || (choice === 'save' && analyticsSwitch.checked);
  analyticsSwitch.checked = analytics;
  saveChoice(analytics);
  applyChoice(analytics);
  panel.classList.remove('is-on');
});

let choice = readChoice();
if (choice === null) {
  setTimeout(() => panel.classList.add('is-on'), calm ? 0 : 2200);
} else {
  applyChoice(choice);
}
