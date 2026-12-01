/*
 * Навігація і кнопки лендингу AI4Teens (Vanilla JS, без jQuery).
 * «Детальніше» -> картка курсу; «Почати» / «Записатися» -> форма зворотного зв'язку;
 * бургер-меню на телефоні; підписка на гайд. Текст вставляється через textContent.
 */
(function () {
  'use strict';

  var COURSES = {
    python: {
      subtitle: 'Напрямок: програмування',
      title: 'Основи Python',
      desc: 'Вивчи найпопулярнішу мову програмування з нуля. Курс поєднує теорію з короткими практичними завданнями в ігровому форматі.',
      topics: ['Змінні, умови, цикли і функції', 'Робота з даними та файлами', 'Створення власного Telegram-бота']
    },
    ai: {
      subtitle: 'Напрямок: штучний інтелект · Хіт',
      title: 'Вступ до AI',
      desc: 'Дізнайся, як працюють сучасні AI-сервіси і як використовувати їх для реальних задач, не забуваючи про безпечне й відповідальне застосування.',
      topics: ['Як працюють ChatGPT і генеративні моделі', 'Створення зображень за описом', 'Практичні AI-помічники для навчання і проєктів']
    },
    webdesign: {
      subtitle: 'Напрямок: веб-дизайн',
      title: 'UI/UX в Figma',
      desc: 'Навчишся створювати сучасні інтерфейси: від ідеї і користувацьких сценаріїв до готового прототипу вебсайту.',
      topics: ['Основи композиції, кольорів і типографіки', 'Прототипування в Figma', 'Підготовка макета до верстки']
    }
  };

  var courseModal = document.getElementById('courseModal');
  var closeCourseBtn = document.getElementById('closeCourse');
  var signupBtn = document.getElementById('courseSignup');
  var currentCourse = null;

  function isHidden(el) { return !!el && el.classList.contains('hidden'); }

  // Відкриває форму «Зв'яжіться з нами» (її показує кнопка «Увійти» з form-validation.js)
  // Форма «Зв'яжіться з нами» (для «Записатися на курс»)
  function openRegistration() {
    var reg = document.getElementById('registration');
    if (!isHidden(reg) || !reg) { return; }
    reg.classList.remove('hidden');
    var first = document.getElementById('username');
    if (first) { first.focus(); }
  }

  // ---- Вхід: тільки пошта і пароль ----
  var loginPanel = document.getElementById('loginPanel');
  var loginBtnEl = document.getElementById('login-btn');
  var loginForm = document.getElementById('loginForm');
  var loginEmail = document.getElementById('loginEmail');
  var loginPassword = document.getElementById('loginPassword');
  var loginMsg = document.getElementById('loginMsg');

  function openLogin() {
    if (!loginPanel) { return; }
    loginPanel.classList.remove('hidden');
    if (loginBtnEl) { loginBtnEl.setAttribute('aria-expanded', 'true'); }
    if (loginEmail) { loginEmail.focus(); }
  }
  function closeLogin() {
    if (!loginPanel || isHidden(loginPanel)) { return; }
    loginPanel.classList.add('hidden');
    if (loginBtnEl) { loginBtnEl.setAttribute('aria-expanded', 'false'); loginBtnEl.focus(); }
  }
  function setLoginError(el, text) {
    if (!el) { return; }
    el.textContent = text;
    el.classList.toggle('hidden', text === '');
  }

  if (loginBtnEl) { loginBtnEl.addEventListener('click', openLogin); }
  var closeLoginBtn = document.getElementById('closeLogin');
  if (closeLoginBtn) { closeLoginBtn.addEventListener('click', closeLogin); }
  if (loginPanel) {
    loginPanel.addEventListener('click', function (e) { if (e.target === loginPanel) { closeLogin(); } });
  }
  if (loginForm && loginEmail && loginPassword) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailVal = loginEmail.value.trim();
      var passVal = loginPassword.value;
      var emailErr = '';
      var passErr = '';
      if (!EMAIL_RE.test(emailVal)) { emailErr = 'Введіть коректний email.'; }
      if (passVal.length < 6) { passErr = 'Пароль має містити щонайменше 6 символів.'; }
      setLoginError(document.getElementById('loginEmailError'), emailErr);
      setLoginError(document.getElementById('loginPasswordError'), passErr);
      loginEmail.setAttribute('aria-invalid', emailErr ? 'true' : 'false');
      loginPassword.setAttribute('aria-invalid', passErr ? 'true' : 'false');
      if (emailErr || passErr) {
        (emailErr ? loginEmail : loginPassword).focus();
        return;
      }
      // Демо: справжнього бекенду немає, тому пароль нікуди не надсилається і не зберігається
      loginForm.reset();
      if (loginMsg) {
        loginMsg.textContent = 'Вхід виконано';
        loginMsg.classList.remove('hidden', 'text-red-400');
        loginMsg.classList.add('text-emerald-400');
      }
    });
  }

  // ---- Модальне вікно курсу ----
  function openCourse(key) {
    var c = COURSES[key];
    if (!c || !courseModal) { return; }
    currentCourse = key;
    document.getElementById('courseSubtitle').textContent = c.subtitle;
    document.getElementById('courseTitle').textContent = c.title;
    document.getElementById('courseDesc').textContent = c.desc;
    var list = document.getElementById('courseTopics');
    list.textContent = '';
    c.topics.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      list.appendChild(li);
    });
    courseModal.classList.remove('hidden');
    if (closeCourseBtn) { closeCourseBtn.focus(); }
  }

  function closeCourse() {
    if (courseModal && !isHidden(courseModal)) {
      courseModal.classList.add('hidden');
      currentCourse = null;
    }
  }

  document.querySelectorAll('[data-course]').forEach(function (btn) {
    btn.addEventListener('click', function () { openCourse(btn.getAttribute('data-course')); });
  });
  if (closeCourseBtn) { closeCourseBtn.addEventListener('click', closeCourse); }
  if (courseModal) {
    courseModal.addEventListener('click', function (e) { if (e.target === courseModal) { closeCourse(); } });
  }
  if (signupBtn) {
    signupBtn.addEventListener('click', function () {
      closeCourse();
      openRegistration();
    });
  }

  // ---- Кнопка «Почати» у шапці ----
  // «Почати» прокручує сторінку до калькулятора, де можна обрати курс
  var startBtn = document.getElementById('start-btn');
  var calculator = document.getElementById('price-widget');
  if (startBtn && calculator) {
    startBtn.addEventListener('click', function () {
      calculator.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var first = document.getElementById('modules-count');
      if (first) { setTimeout(function () { first.focus({ preventScroll: true }); }, 500); }
    });
  }

  // ---- Бургер-меню на телефоні ----
  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      var nowHidden = mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', nowHidden ? 'false' : 'true');
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
  var mobileLogin = document.getElementById('mobile-login-btn');
  if (mobileLogin) {
    mobileLogin.addEventListener('click', function () {
      if (mobileMenu) { mobileMenu.classList.add('hidden'); }
      openLogin();
    });
  }

  // ---- Підписка на гайд (блок «Отримати доступ до матеріалів») ----
  var subForm = document.getElementById('subscribe-form');
  var subEmail = document.getElementById('subscribe-email');
  var subMsg = document.getElementById('subscribe-msg');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showSubMsg(text, ok) {
    if (!subMsg) { return; }
    subMsg.textContent = text;
    subMsg.classList.remove('hidden', 'text-red-400', 'text-emerald-400');
    subMsg.classList.add(ok ? 'text-emerald-400' : 'text-red-400');
  }

  if (subForm && subEmail) {
    subForm.addEventListener('submit', function (e) {
      e.preventDefault();   // сторінка не перезавантажується
      var value = subEmail.value.trim();
      if (!EMAIL_RE.test(value)) {
        showSubMsg('Введіть коректний email, наприклад name@mail.com.', false);
        subEmail.focus();
        return;
      }
      subForm.reset();
      showSubMsg('Дякуємо! Гайд надійде на вашу пошту.', true);
    });
  }

  // Escape закриває картку курсу
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCourse(); closeLogin(); }
  });
})();
