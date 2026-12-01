/*
 * Лабораторна робота №11. Інтерактивний віджет «Калькулятор вартості курсу AI4Teens».
 * Vanilla JavaScript, без jQuery. Уся логіка загорнута в IIFE (ізоляція від глобального простору).
 */
(function () {
  'use strict';

  // Бізнес-правила (таблиця з етапу 1)
  var CONFIG = {
    basePrice: 2000,          // базова вартість курсу, грн
    perModule: 500,           // +500 грн за модуль
    minModules: 1,
    maxModules: 20,
    levels: {                 // +0 / +1500 / +3000
      basic: 0,
      advanced: 1500,
      expert: 3000
    },
    certificate: 800,         // чекбокс «Сертифікат»
    mentoring: 2000           // чекбокс «Менторство»
  };

  var MSG_RANGE = 'Введіть кількість модулів від 1 до 20.';
  var MSG_LEVEL = 'Оберіть рівень курсу зі списку.';

  /**
   * Перевіряє кількість модулів.
   * Повертає { ok: true, value } або { ok: false, error }.
   * Не допускає порожнього поля, NaN, Infinity, від'ємних значень, нуля та завеликих чисел.
   * Дробові значення нормалізуються до цілого (2.5 -> 3).
   */
  function validateModules(raw) {
    if (raw === null || raw === undefined) {
      return { ok: false, error: MSG_RANGE };
    }
    var text = String(raw).trim().replace(',', '.');
    if (text === '') {
      return { ok: false, error: MSG_RANGE };
    }
    var num = Number(text);
    if (!isFinite(num) || Number.isNaN(num)) {
      return { ok: false, error: MSG_RANGE };
    }
    if (num < CONFIG.minModules || num > CONFIG.maxModules) {
      return { ok: false, error: MSG_RANGE };
    }
    return { ok: true, value: Math.round(num) };
  }

  /**
   * Рахує загальну вартість за станом форми.
   * state: { modules, level, certificate, mentoring }
   */
  function calculateTotal(state) {
    var modules = validateModules(state.modules);
    if (!modules.ok) {
      return { ok: false, error: modules.error };
    }
    if (!Object.prototype.hasOwnProperty.call(CONFIG.levels, state.level)) {
      return { ok: false, error: MSG_LEVEL };
    }
    var total =
      CONFIG.basePrice +
      modules.value * CONFIG.perModule +
      CONFIG.levels[state.level] +
      (state.certificate ? CONFIG.certificate : 0) +
      (state.mentoring ? CONFIG.mentoring : 0);
    return { ok: true, total: total };
  }

  /** Форматує суму: 8800 -> "8 800 грн" */
  function formatUAH(amount) {
    return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
  }

  // Експорт для тестів у Node.js (у браузері вимкнено)
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG: CONFIG, validateModules: validateModules, calculateTotal: calculateTotal, formatUAH: formatUAH };
  }

  // ---------- DOM-частина ----------
  if (typeof document === 'undefined') { return; }

  function init() {
    var modulesInput = document.getElementById('modules-count');
    var levelSelect = document.getElementById('course-level');
    var certBox = document.getElementById('opt-certificate');
    var mentorBox = document.getElementById('opt-mentoring');
    var totalEl = document.getElementById('total-price');
    var errorEl = document.getElementById('error-modules');

    // Захист: якщо якогось елемента немає на сторінці, віджет мовчки не запускається (без падіння сторінки)
    if (!modulesInput || !levelSelect || !certBox || !mentorBox || !totalEl || !errorEl) {
      if (window.console && console.warn) {
        console.warn('Віджет калькулятора: не знайдено потрібні елементи DOM.');
      }
      return;
    }

    function showError(message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      modulesInput.setAttribute('aria-invalid', 'true');
      modulesInput.classList.add('border-red-500', 'ring-2', 'ring-red-200');
      modulesInput.classList.remove('border-slate-700');
    }

    function clearError() {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      modulesInput.setAttribute('aria-invalid', 'false');
      modulesInput.classList.remove('border-red-500', 'ring-2', 'ring-red-200');
      modulesInput.classList.add('border-slate-700');
    }

    function render() {
      var result = calculateTotal({
        modules: modulesInput.value,
        level: levelSelect.value,
        certificate: certBox.checked,
        mentoring: mentorBox.checked
      });
      if (!result.ok) {
        showError(result.error);
        totalEl.textContent = '—';   // не показуємо 0, NaN чи від'ємні суми
        return;
      }
      clearError();
      totalEl.textContent = formatUAH(result.total);
    }

    // input — для числового поля (миттєвий відгук на кожну цифру)
    modulesInput.addEventListener('input', render);
    // change — для select та checkbox
    levelSelect.addEventListener('change', render);
    certBox.addEventListener('change', render);
    mentorBox.addEventListener('change', render);

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
