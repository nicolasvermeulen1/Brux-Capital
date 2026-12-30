let form = document.querySelector('.enquiry-form');
if (form) {
  let status = form.querySelector('.form-status');
  let submit = form.querySelector('[type="submit"]');
  let messages = {
    name: 'Please enter your full name.',
    email: 'Please enter a valid email address.',
    language: 'Please choose a language.',
    nature: 'Please choose the nature of your enquiry.',
    message: 'Please write a short message.'
  };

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
      status.textContent = 'This form is not connected yet, so your enquiry has not been sent.';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Sending your enquiry.';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(response => {
        if (!response.ok) throw new Error(response.status);
        form.reset();
        status.textContent = 'Thank you. Your enquiry has been sent.';
      })
      .catch(() => {
        status.textContent = 'Your enquiry could not be sent. Please try again later.';
      })
      .then(() => {
        submit.disabled = false;
      });
  });
}
