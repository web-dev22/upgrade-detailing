(function () {
  'use strict';

  /* ---------- Иконки Lucide ---------- */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
  document.addEventListener('DOMContentLoaded', refreshIcons);

  /* ---------- Шапка при скролле ---------- */
  var header = document.getElementById('header');
  function onScrollHeader() {
    if (window.scrollY > 12) {
      header.classList.add('border-zinc-800', 'shadow-card');
    } else {
      header.classList.remove('border-zinc-800', 'shadow-card');
    }
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobile-menu');
  function closeMobileMenu() {
    mobileMenu.classList.add('hidden');
    burger.innerHTML = '<i data-lucide="menu" class="w-5 h-5"></i>';
    refreshIcons();
  }
  burger.addEventListener('click', function () {
    var isHidden = mobileMenu.classList.toggle('hidden');
    burger.innerHTML = isHidden
      ? '<i data-lucide="menu" class="w-5 h-5"></i>'
      : '<i data-lucide="x" class="w-5 h-5"></i>';
    refreshIcons();
  });
  document.querySelectorAll('.mobile-link').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ---------- Плавный скролл по data-scroll ---------- */
  document.querySelectorAll('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-scroll'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- Появление при скролле ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Бегущая строка брендов ---------- */
  var brands = ['PORSCHE', 'BMW', 'MERCEDES-BENZ', 'TOYOTA', 'LEXUS', 'ZEEKR', 'AUDI', 'RANGE ROVER', 'VOLKSWAGEN', 'GEELY', 'HYUNDAI', 'KIA'];
  var brandHTML = brands.map(function (b) {
    return '<span class="flex items-center gap-10"><span>' + b + '</span><span class="w-1 h-1 rounded-full bg-zinc-700"></span></span>';
  }).join('');
  document.getElementById('brands-a').innerHTML = brandHTML;
  document.getElementById('brands-b').innerHTML = brandHTML;

  /* ---------- Уведомления (toast) ---------- */
  var toastContainer = document.getElementById('toast-container');
  function showToast(title, message) {
    var toast = document.createElement('div');
    toast.className = 'toast pointer-events-auto w-full sm:w-[360px] rounded-2xl border border-zinc-700 bg-card/95 backdrop-blur-xl p-[18px] shadow-card flex items-start gap-3.5';
    toast.innerHTML =
      '<span class="grid place-items-center w-10 h-10 rounded-xl bg-white text-graphite shrink-0"><i data-lucide="check" class="w-5 h-5"></i></span>' +
      '<span><span class="block font-bold text-sm">' + title + '</span>' +
      '<span class="block mt-0.5 text-sm text-zinc-400 leading-snug">' + message + '</span></span>';
    toastContainer.appendChild(toast);
    refreshIcons();
    setTimeout(function () {
      toast.classList.add('hide');
      setTimeout(function () { toast.remove(); }, 400);
    }, 4200);
  }

  /* ---------- Валидация телефона ---------- */
  function isValidPhone(value) {
    var digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  /* ================= 2 ЧАСТЬ: КВИЗ / МОДАЛКА / ЛАЙТБОКС ================= */

  /* ---------- Квиз-калькулятор ---------- */
  var WHATSAPP_PHONE = '79020066777';
  var TELEGRAM_DIRECT_URL = 'https://t.me/+79020066777';

  // Базовые цены услуг (₽), множители по классу авто
  var SVC_PRICES = { film: 15000, tint: 3500, polish: 12000, tuning: 8000 };
  var CLASS_MULTIPLIERS = { sedan: 1, crossover: 1.2, suv: 1.4, premium: 1.6 };

  var quizState = { step: 1, carClass: null, carClassLabel: '', services: [] };
  var quizPanels = document.querySelectorAll('.quiz-panel');
  var quizNext = document.getElementById('quiz-next');
  var quizPrev = document.getElementById('quiz-prev');
  var quizPhone = document.getElementById('quiz-phone');
  var quizPhoneError = document.getElementById('quiz-phone-error');

  function fmtMoney(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function showQuizStep(step) {
    quizState.step = step;
    quizPanels.forEach(function (p) {
      p.classList.toggle('hidden', p.getAttribute('data-panel') !== String(step));
    });
    document.querySelectorAll('[data-step-ind]').forEach(function (ind) {
      var n = Number(ind.getAttribute('data-step-ind'));
      var dot = ind.querySelector('.quiz-dot');
      var label = ind.querySelector('span:last-child');
      if (n < step) {
        dot.className = 'quiz-dot grid place-items-center w-8 h-8 rounded-full bg-white text-graphite text-xs font-bold transition-all';
        if (label) label.className = 'hidden sm:block text-xs font-semibold text-zinc-300';
      } else if (n === step) {
        dot.className = 'quiz-dot grid place-items-center w-8 h-8 rounded-full border border-white bg-white text-graphite text-xs font-bold transition-all';
        if (label) label.className = 'hidden sm:block text-xs font-semibold text-white';
      } else {
        dot.className = 'quiz-dot grid place-items-center w-8 h-8 rounded-full border border-zinc-700 bg-card2 text-xs font-bold text-zinc-400 transition-all';
        if (label) label.className = 'hidden sm:block text-xs font-semibold text-zinc-500';
      }
    });
    document.querySelectorAll('[data-step-line]').forEach(function (line) {
      var n = Number(line.getAttribute('data-step-line'));
      line.className = 'h-px w-6 sm:w-12 transition-colors ' + (n < step ? 'bg-white' : 'bg-zinc-800');
    });
    quizPrev.classList.toggle('hidden', step === 1);
    quizNext.classList.toggle('hidden', step === 3);
    if (step === 3) renderQuizResult();
  }

  function quizPanelError(step, text) {
    var panel = document.querySelector('.quiz-panel[data-panel="' + step + '"]');
    var err = panel && panel.querySelector('.quiz-error');
    if (!err) return;
    if (text) {
      err.textContent = text;
      err.classList.remove('hidden');
    } else {
      err.classList.add('hidden');
    }
  }

  // Выбор опций (шаг 1 — radio, шаг 2 — multi)
  document.querySelectorAll('.quiz-panel[data-panel="1"] .quiz-opt').forEach(function (opt) {
    opt.addEventListener('click', function () {
      var panel = opt.closest('.quiz-panel');
      panel.querySelectorAll('.quiz-opt').forEach(function (o) { o.classList.remove('selected'); });
      opt.classList.add('selected');
      quizState.carClass = opt.getAttribute('data-class');
      quizState.carClassLabel = opt.getAttribute('data-label');
      quizPanelError(1, null);
    });
  });
  document.querySelectorAll('.quiz-panel[data-panel="2"] .quiz-opt').forEach(function (opt) {
    opt.addEventListener('click', function () {
      opt.classList.toggle('selected');
      quizPanelError(2, null);
    });
  });

  function calcTotal() {
    var mult = CLASS_MULTIPLIERS[quizState.carClass] || 1;
    var total = 0;
    quizState.services.forEach(function (svc) {
      total += (SVC_PRICES[svc.id] || 0) * mult;
    });
    return total;
  }

  function renderQuizResult() {
    quizState.services = [];
    document.querySelectorAll('.quiz-panel[data-panel="2"] .quiz-opt.selected').forEach(function (opt) {
      quizState.services.push({ id: opt.getAttribute('data-svc'), label: opt.getAttribute('data-label') });
    });
    var rows = '<div class="flex items-center justify-between gap-4"><span class="text-zinc-400">Автомобиль</span><span class="font-bold text-white">' + quizState.carClassLabel + '</span></div>';
    quizState.services.forEach(function (svc) {
      var price = (SVC_PRICES[svc.id] || 0) * (CLASS_MULTIPLIERS[quizState.carClass] || 1);
      rows += '<div class="flex items-center justify-between gap-4"><span class="text-zinc-400">' + svc.label + '</span><span class="font-bold text-white">' + fmtMoney(price) + '</span></div>';
    });
    document.getElementById('quiz-result').innerHTML = rows;
    document.getElementById('quiz-total').textContent = fmtMoney(calcTotal());
  }

  quizNext.addEventListener('click', function () {
    if (quizState.step === 1) {
      if (!quizState.carClass) {
        quizPanelError(1, 'Выберите класс автомобиля, чтобы продолжить.');
        return;
      }
      showQuizStep(2);
    } else if (quizState.step === 2) {
      var any = document.querySelectorAll('.quiz-panel[data-panel="2"] .quiz-opt.selected').length > 0;
      if (!any) {
        quizPanelError(2, 'Выберите хотя бы одну услугу.');
        return;
      }
      showQuizStep(3);
    }
  });
  quizPrev.addEventListener('click', function () {
    if (quizState.step === 3) showQuizStep(2);
    else if (quizState.step === 2) showQuizStep(1);
  });

  function buildQuizMessage() {
    var lines = ['Здравствуйте! Расчёт с сайта UPGRADE Detailing:', '— Автомобиль: ' + quizState.carClassLabel];
    quizState.services.forEach(function (svc) {
      lines.push('— Услуга: ' + svc.label);
    });
    lines.push('— Примерная стоимость: ' + fmtMoney(calcTotal()));
    lines.push('— Телефон: ' + quizPhone.value.trim());
    return lines.join('\n');
  }

  function sendQuiz(kind) {
    if (!isValidPhone(quizPhone.value)) {
      quizPhoneError.classList.remove('hidden');
      quizPhone.focus();
      return;
    }
    quizPhoneError.classList.add('hidden');
    var text = encodeURIComponent(buildQuizMessage());
    var url = kind === 'tg'
      ? TELEGRAM_DIRECT_URL + '?text=' + text
      : 'https://wa.me/' + WHATSAPP_PHONE + '?text=' + text;
    window.open(url, '_blank', 'noopener');
    showToast('Заявка отправлена!', 'Мы свяжемся с вами в ближайшее время.');
  }

  document.getElementById('quiz-send-wa').addEventListener('click', function () { sendQuiz('wa'); });
  document.getElementById('quiz-send-tg').addEventListener('click', function () { sendQuiz('tg'); });
  showQuizStep(1);

  /* ---------- Модальное окно «Узнать точную цену» ---------- */
  var serviceModal = document.getElementById('service-modal');
  var modalTitle = document.getElementById('modal-title');
  var modalDesc = document.getElementById('modal-desc');
  var modalPrice = document.getElementById('modal-price');
  var modalPhone = document.getElementById('modal-phone');
  var modalPhoneError = document.getElementById('modal-phone-error');
  var modalService = '';

  function openServiceModal(btn) {
    modalService = btn.getAttribute('data-service') || '';
    modalTitle.textContent = modalService;
    modalDesc.textContent = btn.getAttribute('data-desc') || '';
    modalPrice.textContent = btn.getAttribute('data-price') || '';
    modalPhone.value = '';
    modalPhoneError.classList.add('hidden');
    serviceModal.classList.remove('hidden');
    serviceModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
  function closeServiceModal() {
    serviceModal.classList.add('hidden');
    serviceModal.classList.remove('flex');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.service-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { openServiceModal(btn); });
  });
  serviceModal.querySelectorAll('.modal-close, .modal-overlay').forEach(function (el) {
    el.addEventListener('click', closeServiceModal);
  });
  document.getElementById('modal-send').addEventListener('click', function () {
    if (!isValidPhone(modalPhone.value)) {
      modalPhoneError.classList.remove('hidden');
      modalPhone.focus();
      return;
    }
    modalPhoneError.classList.add('hidden');
    var text = encodeURIComponent(
      'Здравствуйте! Хочу узнать точную цену на услугу: ' + modalService +
      '. Ориентир: ' + modalPrice.textContent + '. Телефон: ' + modalPhone.value.trim()
    );
    window.open('https://wa.me/' + WHATSAPP_PHONE + '?text=' + text, '_blank', 'noopener');
    closeServiceModal();
    showToast('Заявка отправлена!', 'Менеджер перезвонит и назовёт точную цену.');
  });

  /* ---------- Лайтбокс галереи ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');

  function openLightbox(card) {
    lightboxImg.src = card.getAttribute('data-img') || '';
    lightboxImg.alt = card.getAttribute('data-caption') || '';
    lightboxCaption.textContent = card.getAttribute('data-caption') || '';
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.work-card').forEach(function (card) {
    card.addEventListener('click', function () { openLightbox(card); });
  });
  lightbox.querySelectorAll('.lightbox-close, .lightbox-overlay').forEach(function (el) {
    el.addEventListener('click', closeLightbox);
  });

  /* ---------- Закрытие по Escape ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!serviceModal.classList.contains('hidden')) closeServiceModal();
    if (!lightbox.classList.contains('hidden')) closeLightbox();
  });
})();
