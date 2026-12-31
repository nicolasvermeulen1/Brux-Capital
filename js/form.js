import { t } from './i18n.js';

let form = document.querySelector('.enquiry-form');
if (form) {
  let status = form.querySelector('.form-status');
  let submit = form.querySelector('[type="submit"]');
  let messages = t('errors');

  let check = input => {
    let field = input.closest('.field');
    let note = field.querySelector('.field-error');
    let ok = input.checkValidity() && (input.type === 'radio' || !input.required || input.value.trim() !== '');
    field.classList.toggle('has-error', !ok);
    input.setAttribute('aria-invalid', !ok);
    if (ok && note) {
      field.removeChild(note);
      input.removeAttribute('aria-describedby');
    }
    if (!ok && !note) {
      note = document.createElement('p');
      note.className = 'field-error';
      note.id = input.name + '-error';
      note.textContent = messages[input.name];
      field.appendChild(note);
      input.setAttribute('aria-describedby', note.id);
    }
    return ok;
  };

  let inputs = ['name', 'email', 'language', 'nature', 'message'].map(n => form.querySelector('[name="' + n + '"]'));
  form.addEventListener('input', e => {
    if (!messages[e.target.name]) return;
    let first = form.querySelector('[name="' + e.target.name + '"]');
    if (first.closest('.field').classList.contains('has-error')) check(first);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    status.textContent = '';
    let wrong = inputs.filter(input => !check(input));
    if (wrong.length) {
      wrong[0].focus();
      return;
    }
    if (form.action.indexOf('your-form-id') > -1) {
      status.textContent = t('notConnected');
      return;
    }
    submit.disabled = true;
    status.textContent = t('sending');
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(response => {
        if (!response.ok) throw new Error(response.status);
        form.reset();
        status.textContent = t('sent');
      })
      .catch(() => {
        status.textContent = t('failed');
      })
      .then(() => {
        submit.disabled = false;
      });
  });
}
