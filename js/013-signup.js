// Footer sign-up: checks the email address and says thank you. Nothing is sent anywhere yet:
// connect a mailing list (or an Instatic form) before launch.
(() => {
  const form = document.querySelector('.hf-ft-form');
  const input = form && form.querySelector('input');
  const button = form && form.querySelector('.hf-ft-btn');
  const hint = document.querySelector('.hf-ft-hint');
  if (!input || !button || !hint) return;
  const base = hint.textContent;
  hint.id = hint.id || 'signup-hint';
  hint.setAttribute('aria-live', 'polite');
  input.setAttribute('aria-describedby', hint.id);
  input.setAttribute('autocomplete', 'email');
  input.type = 'email';
  const red = '#b3261e';

  function send() {
    const value = input.value.trim();
    const ok = value !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    input.setAttribute('aria-invalid', String(!ok));
    input.style.borderColor = ok ? '' : red;
    hint.style.color = ok ? '' : red;
    if (!ok) {
      hint.textContent = value === '' ? 'Enter your email address to sign up.' : 'That email address is missing something. Check it looks like name@example.com.';
      input.focus();
      return;
    }
    hint.textContent = "Thanks. We'll email you when the next drop is ready.";
    button.textContent = 'Signed up';
    button.setAttribute('aria-disabled', 'true');
    input.readOnly = true;
  }
  button.style.cursor = 'pointer';
  button.addEventListener('click', (e) => { e.preventDefault(); if (button.getAttribute('aria-disabled') !== 'true') send(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!input.readOnly) send(); } });
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') !== 'true') return;
    input.removeAttribute('aria-invalid'); input.style.borderColor = ''; hint.style.color = ''; hint.textContent = base;
  });
})();
