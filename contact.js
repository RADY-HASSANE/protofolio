(() => {
  const form = document.getElementById('ct-contact-form');
  const status = document.getElementById('ct-form-status');
  const button = form?.querySelector('.ct-submit');
  const emailButton = document.querySelector('#contact .ct-copy-btn');
  const copyFeedback = document.getElementById('cx-copy-feedback');
  const getLang = () => (document.documentElement.lang === 'fr' ? 'fr' : 'en');

  const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2"/></svg>';
  const CHECK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>';
  let copyTimer;

  function syncContactLanguage() {
    const language = getLang();
    document.querySelectorAll('#contact [data-en-placeholder][data-fr-placeholder]').forEach((el) => {
      el.placeholder = el.dataset[language + 'Placeholder'];
    });
    document.querySelectorAll('#contact select option[data-en][data-fr]').forEach((option) => {
      option.textContent = option.dataset[language];
    });
    if (emailButton && emailButton.dataset.copied !== 'true') {
      emailButton.setAttribute(
        'aria-label',
        language === 'fr' ? 'Copier l’adresse e-mail' : 'Copy email address'
      );
    }
  }

  syncContactLanguage();
  new MutationObserver(syncContactLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
  });

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const key = form.querySelector('[name="access_key"]')?.value.trim();
      if (!key || key === '[MA_CLE]') {
        status.textContent =
          getLang() === 'fr'
            ? 'Configurez votre clé Web3Forms avant l’envoi.'
            : 'Please configure your Web3Forms access key before sending.';
        status.dataset.state = 'error';
        return;
      }
      const original = button.innerHTML;
      button.disabled = true;
      const labelSpan = button.querySelector('span');
      if (labelSpan) {
        labelSpan.textContent = getLang() === 'fr' ? 'Envoi...' : 'Sending...';
      }
      status.textContent = '';
      delete status.dataset.state;
      try {
        const data = new FormData(form);
        const topic = data.get('topic');
        data.set('subject', `Portfolio contact — ${topic}`);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: data
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Submission failed');
        }
        status.textContent =
          getLang() === 'fr'
            ? 'Merci ! Votre message a bien été envoyé.'
            : 'Thank you! Your message has been sent successfully.';
        status.dataset.state = 'success';
        form.reset();
        syncContactLanguage();
      } catch (error) {
        console.error('Contact form error:', error);
        status.textContent =
          getLang() === 'fr'
            ? 'Une erreur est survenue. Réessayez ou contactez-moi par e-mail.'
            : 'Something went wrong. Please try again or contact me by email.';
        status.dataset.state = 'error';
      } finally {
        button.disabled = false;
        button.innerHTML = original;
      }
    });
  }

  if (emailButton) {
    emailButton.addEventListener('click', async () => {
      const email = emailButton.dataset.email;
      const fr = getLang() === 'fr';
      let ok = false;
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch {
        const field = document.createElement('textarea');
        field.value = email;
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        field.remove();
      }

      clearTimeout(copyTimer);
      if (ok) {
        emailButton.dataset.copied = 'true';
        emailButton.innerHTML = CHECK_ICON;
        emailButton.setAttribute(
          'aria-label',
          fr ? 'Adresse e-mail copiée' : 'Email address copied'
        );
        if (copyFeedback) copyFeedback.textContent = fr ? 'Copié !' : 'Copied!';
      } else {
        if (copyFeedback) copyFeedback.textContent = fr ? 'Échec' : 'Failed';
      }

      copyTimer = setTimeout(() => {
        delete emailButton.dataset.copied;
        emailButton.innerHTML = COPY_ICON;
        if (copyFeedback) copyFeedback.textContent = '';
        syncContactLanguage();
      }, 1800);
    });
  }
})();
