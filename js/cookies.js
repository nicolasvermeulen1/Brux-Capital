import { calm } from './utils.js';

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
  <h2 id="cookies-title">Your cookie choice</h2>
  <p>We would like to use Google Analytics to see which pages are visited. It stays off unless you turn it on.</p>
  <div class="cookie-row">
    <div class="cookie-top"><span>Your choice</span><span>Always on</span></div>
    <details>
      <summary>What is stored</summary>
      <dl>
        <dt>Name</dt><dd>brux_consent</dd>
        <dt>Provider</dt><dd>This website</dd>
        <dt>Purpose</dt><dd>Remembers your cookie choice</dd>
        <dt>Lasts</dt><dd>6 months</dd>
      </dl>
    </details>
  </div>
  <div class="cookie-row">
    <div class="cookie-top">
      <label for="analytics">Analytics</label>
      <span class="switch"><input type="checkbox" role="switch" id="analytics"><span></span></span>
    </div>
    <details>
      <summary>What is stored</summary>
      <dl>
        <dt>Names</dt><dd>_ga and _ga_[ID]</dd>
        <dt>Provider</dt><dd>Google Analytics</dd>
        <dt>Purpose</dt><dd>Tells visitors apart and counts visits</dd>
        <dt>Lasts</dt><dd>2 years</dd>
      </dl>
    </details>
  </div>
  <div class="cookie-actions">
    <button type="button" class="solid" data-choice="no">Reject</button>
    <button type="button" class="solid" data-choice="yes">Accept</button>
    <button type="button" data-choice="save">Save my choice</button>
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
