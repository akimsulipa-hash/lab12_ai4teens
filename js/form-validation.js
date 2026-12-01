/*
 * Валідація форми зворотного зв'язку (lab9), адаптована для lab7.
 * Vanilla JS, без jQuery. Повідомлення — тільки через textContent.
 */
(function () {
  'use strict';

  // Кнопка «Увійти» відкриває форму «Зв'яжіться з нами» поверх сторінки (модальне вікно)
  var loginBtn = document.getElementById('login-btn');
  var regModal = document.getElementById('registration');
  var closeRegBtn = document.getElementById('closeRegistration');

  function openRegistration() {
    if (!regModal) { return; }
    regModal.classList.remove('hidden');
    if (loginBtn) { loginBtn.setAttribute('aria-expanded', 'true'); }
    var firstField = document.getElementById('username');
    if (firstField) { firstField.focus(); }
  }

  function closeRegistration() {
    if (!regModal || regModal.classList.contains('hidden')) { return; }
    regModal.classList.add('hidden');
    if (loginBtn) { loginBtn.setAttribute('aria-expanded', 'false'); loginBtn.focus(); }
  }

  if (closeRegBtn) { closeRegBtn.addEventListener('click', closeRegistration); }
  if (regModal) {
    regModal.addEventListener('click', function (e) { if (e.target === regModal) { closeRegistration(); } });
  }

  var form = document.getElementById('feedbackForm');
  var modal = document.getElementById('successModal');
  var closeBtn = document.getElementById('closeModal');
  if (!form) { return; }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^\+?[0-9\s()-]{10,20}$/;

  // Кожне поле: функція повертає текст помилки або порожній рядок
  var validators = {
    username: function (v) {
      if (v.length < 2 || v.length > 50) { return "Ім'я має містити від 2 до 50 символів."; }
      return '';
    },
    email: function (v) {
      if (!EMAIL_RE.test(v)) { return 'Введіть коректний email, наприклад name@mail.com.'; }
      return '';
    },
    phone: function (v) {
      if (v === '') { return ''; }            // телефон необов'язковий
      if (!PHONE_RE.test(v)) { return 'Введіть телефон у форматі +380 XX XXX XX XX.'; }
      return '';
    },
    message: function (v) {
      if (v.length < 10 || v.length > 1000) { return 'Повідомлення має містити від 10 до 1000 символів.'; }
      return '';
    }
  };

  function getField(name) { return document.getElementById(name); }
  function getErrorEl(name) { return document.getElementById(name + 'Error'); }

  function setError(name, message) {
    var field = getField(name);
    var errorEl = getErrorEl(name);
    if (!field || !errorEl) { return; }
    errorEl.textContent = message;
    errorEl.classList.toggle('hidden', message === '');
    field.setAttribute('aria-invalid', message === '' ? 'false' : 'true');
    field.classList.toggle('border-red-500', message !== '');
    field.classList.toggle('border-slate-700', message === '');
  }

  function checkField(name) {
    var field = getField(name);
    if (!field) { return ''; }
    if (name === 'agreement') {
      return field.checked ? '' : 'Потрібно погодитися з політикою конфіденційності.';
    }
    var value = field.value.trim();
    if (validators[name] && value === '' && name !== 'phone') {
      return 'Це поле обовʼязкове.';
    }
    return validators[name] ? validators[name](value) : '';
  }

  var FIELDS = ['username', 'email', 'phone', 'message', 'agreement'];

  // Перевірка при втраті фокусу і при введенні, якщо помилка вже показана
  FIELDS.forEach(function (name) {
    var field = getField(name);
    if (!field) { return; }
    field.addEventListener('blur', function () { setError(name, checkField(name)); });
    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') { setError(name, checkField(name)); }
    });
    field.addEventListener('change', function () {
      if (name === 'agreement') { setError(name, checkField(name)); }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstInvalid = null;
    FIELDS.forEach(function (name) {
      var msg = checkField(name);
      setError(name, msg);
      if (msg && !firstInvalid) { firstInvalid = getField(name); }
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    form.reset();
    FIELDS.forEach(function (name) { setError(name, ''); });
    if (modal) {
      modal.classList.remove('hidden');
      if (closeBtn) { closeBtn.focus(); }
    }
  });

  function closeModal() {
    if (modal) { modal.classList.add('hidden'); }
  }
  if (closeBtn) { closeBtn.addEventListener('click', closeModal); }
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) { closeModal(); } });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeRegistration(); }
  });
})();
