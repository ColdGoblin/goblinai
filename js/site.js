/* GoblinAI: mobile nav toggle + contact form validation. No network calls. */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  var form = document.getElementById('contact-form');
  if (!form) return;
  var msgs = JSON.parse(form.getAttribute('data-messages'));
  var status = document.getElementById('form-status');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, text) {
    var err = document.getElementById(input.id + '-error');
    if (text) {
      input.setAttribute('aria-invalid', 'true');
      err.textContent = text;
    } else {
      input.removeAttribute('aria-invalid');
      err.textContent = '';
    }
  }

  function check(input) {
    var v = input.value.trim();
    if (input.required && !v) { setError(input, msgs[input.name + '_required'] || msgs.required); return false; }
    if (input.type === 'email' && v && !emailRe.test(v)) { setError(input, msgs.email_invalid); return false; }
    setError(input, '');
    return true;
  }

  var fields = form.querySelectorAll('input:not([type=hidden]):not([type=checkbox]), textarea');
  Array.prototype.forEach.call(fields, function (f) {
    f.addEventListener('blur', function () { if (f.value) check(f); });
  });

  form.addEventListener('submit', function (e) {
    var firstBad = null;
    Array.prototype.forEach.call(fields, function (f) {
      if (!check(f) && !firstBad) firstBad = f;
    });
    status.hidden = false;
    if (firstBad) {
      e.preventDefault();
      status.className = 'form-status form-status--warn';
      status.textContent = msgs.summary_error;
      firstBad.focus();
      return;
    }
    // Web form: post to the form service and show the result here.
    var action = form.getAttribute('action') || '';
    if (action.indexOf('web3forms.com') !== -1) {
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      status.className = 'form-status';
      status.textContent = msgs.sending;
      if (btn) btn.disabled = true;
      fetch(action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.success) throw new Error(res.message || 'failed');
          status.className = 'form-status form-status--ok';
          status.textContent = msgs.success;
          form.reset();
        })
        .catch(function () {
          status.className = 'form-status form-status--warn';
          status.textContent = msgs.error;
        })
        .then(function () { if (btn) btn.disabled = false; status.focus(); });
      return;
    }
    // When a real endpoint is connected, show msgs.success and msgs.next after a confirmed response.
  });
})();
