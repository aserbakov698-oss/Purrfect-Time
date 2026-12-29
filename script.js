'use strict';

/* =========================================================================
   ВАЛИДАЦИЯ ФОРМ «Purrfect Time»
   - Форма бронирования: HTML5 + JS (ручная проверка)
   - Форма подписки: ручная JS-валидация (novalidate)
   ========================================================================= */

// =========================================================================
// УТИЛИТЫ
// =========================================================================

// Упрощённая проверка email (не подтверждает существование ящика)
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Упрощённая проверка телефона (10-18 цифр/символов)
function isValidPhone(value) {
  return /^[\+]?[0-9\s\-\(\)]{10,18}$/.test(value);
}

// Вывод ошибки и обновление aria-invalid
function showError(field, errorId, errorText) {
  const errorElement = document.getElementById(errorId);
  if (errorElement) {
    errorElement.textContent = errorText;
  }
  field.setAttribute('aria-invalid', errorText ? 'true' : 'false');
  return errorText === '';
}

// =========================================================================
// ФОРМА БРОНИРОВАНИЯ
// =========================================================================
const bookingForm = document.getElementById('bookingForm');
const bookingMessage = document.getElementById('bookingMessage');

if (bookingForm) {
  const bookingFields = {
    name: document.getElementById('booking-name'),
    email: document.getElementById('booking-email'),
    phone: document.getElementById('booking-phone'),
    date: document.getElementById('booking-date'),
    tariff: document.getElementById('booking-tariff')
  };

  // Функции проверки — возвращают текст ошибки или пустую строку
  function validateBookingName(value) {
    const name = value.trim();
    if (name === '') return 'Введите ваше имя.';
    if (name.length < 2) return 'Имя должно содержать не менее 2 символов.';
    return '';
  }

  function validateBookingEmail(value) {
    const email = value.trim();
    if (email === '') return 'Введите электронную почту.';
    if (!isValidEmail(email)) return 'Введите email в формате name@example.com.';
    return '';
  }

  function validateBookingPhone(value) {
    const phone = value.trim();
    if (phone === '') return 'Введите номер телефона.';
    if (!isValidPhone(phone)) return 'Введите номер в формате +7 (XXX) XXX-XX-XX.';
    return '';
  }

  function validateBookingDate(value) {
    if (!value) return 'Выберите дату.';
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) return 'Дата не может быть в прошлом.';
    return '';
  }

  function validateBookingTariff(value) {
    if (!value) return 'Выберите тариф.';
    return '';
  }

  // Проверка одного поля по имени
  function validateBookingField(name) {
    switch (name) {
      case 'name':
        return showError(bookingFields.name, 'bookingNameError', validateBookingName(bookingFields.name.value));
      case 'email':
        return showError(bookingFields.email, 'bookingEmailError', validateBookingEmail(bookingFields.email.value));
      case 'phone':
        return showError(bookingFields.phone, 'bookingPhoneError', validateBookingPhone(bookingFields.phone.value));
      case 'date':
        return showError(bookingFields.date, 'bookingDateError', validateBookingDate(bookingFields.date.value));
      case 'tariff':
        return showError(bookingFields.tariff, 'bookingTariffError', validateBookingTariff(bookingFields.tariff.value));
      default:
        return true;
    }
  }

  // Проверка всей формы
  function validateBookingForm() {
    return [
      validateBookingField('name'),
      validateBookingField('email'),
      validateBookingField('phone'),
      validateBookingField('date'),
      validateBookingField('tariff')
    ].every(result => result === true);
  }

  // Проверка поля при потере фокуса
  Object.entries(bookingFields).forEach(([name, field]) => {
    const eventName = field.type === 'checkbox' ? 'change' : 'blur';
    field.addEventListener(eventName, () => validateBookingField(name));

    if (field.type !== 'checkbox') {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateBookingField(name);
        }
      });
    }
  });

  // Установка минимальной даты (сегодня)
  const today = new Date().toISOString().split('T')[0];
  bookingFields.date.setAttribute('min', today);

  // Обработка отправки
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateBookingForm()) {
      bookingMessage.textContent = 'Исправьте ошибки в отмеченных полях.';
      bookingMessage.style.color = '#c62828';

      const firstInvalid = bookingForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Считываем данные
    const name = bookingFields.name.value.trim();
    const email = bookingFields.email.value.trim();
    const phone = bookingFields.phone.value.trim();
    const date = bookingFields.date.value;
    const tariffSelect = bookingFields.tariff;
    const tariffText = tariffSelect.options[tariffSelect.selectedIndex].text;
    const message = document.getElementById('booking-message').value.trim();

    // Имитация отправки через alert
    alert(
      'Заявка на бронирование принята!\n\n' +
      'Имя: ' + name + '\n' +
      'Email: ' + email + '\n' +
      'Телефон: ' + phone + '\n' +
      'Дата: ' + date + '\n' +
      'Тариф: ' + tariffText +
      (message ? '\nКомментарий: ' + message : '')
    );

    // Вывод данных рядом с формой
    bookingMessage.textContent = 'Спасибо, ' + name + '! Ваша заявка на ' + tariffText + ' принята. Мы свяжемся с вами по email ' + email + '.';
    bookingMessage.style.color = '#28744b';

    // Сброс формы
    bookingForm.reset();
    Object.values(bookingFields).forEach(field => {
      field.setAttribute('aria-invalid', 'false');
    });
    document.querySelectorAll('#bookingForm .error').forEach(el => el.textContent = '');
  });
}

// =========================================================================
// ФОРМА ПОДПИСКИ
// =========================================================================
const subscriptionForm = document.getElementById('subscriptionForm');
const subscriptionMessage = document.getElementById('subscriptionMessage');
const subscriptionResult = document.getElementById('subscriptionResult');

if (subscriptionForm) {
  const subscriptionFields = {
    name: document.getElementById('sub-name'),
    email: document.getElementById('sub-email'),
    terms: document.getElementById('sub-terms')
  };

  function validateSubName(value) {
    const name = value.trim();
    if (name === '') return 'Введите ваше имя.';
    if (name.length < 2) return 'Имя должно содержать не менее 2 символов.';
    return '';
  }

  function validateSubEmail(value) {
    const email = value.trim();
    if (email === '') return 'Введите электронную почту.';
    if (!isValidEmail(email)) return 'Введите email в формате name@example.com.';
    return '';
  }

  function validateSubTerms(isChecked) {
    return isChecked ? '' : 'Необходимо согласиться с получением рассылки.';
  }

  function validateSubscriptionField(name) {
    switch (name) {
      case 'name':
        return showError(subscriptionFields.name, 'subNameError', validateSubName(subscriptionFields.name.value));
      case 'email':
        return showError(subscriptionFields.email, 'subEmailError', validateSubEmail(subscriptionFields.email.value));
      case 'terms':
        return showError(subscriptionFields.terms, 'subTermsError', validateSubTerms(subscriptionFields.terms.checked));
      default:
        return true;
    }
  }

  function validateSubscriptionForm() {
    return [
      validateSubscriptionField('name'),
      validateSubscriptionField('email'),
      validateSubscriptionField('terms')
    ].every(result => result === true);
  }

  // Проверка при потере фокуса
  Object.entries(subscriptionFields).forEach(([name, field]) => {
    const eventName = field.type === 'checkbox' ? 'change' : 'blur';
    field.addEventListener(eventName, () => validateSubscriptionField(name));

    if (field.type !== 'checkbox') {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateSubscriptionField(name);
        }
      });
    }
  });

  // Обработка отправки
  subscriptionForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateSubscriptionForm()) {
      subscriptionMessage.textContent = 'Исправьте ошибки в отмеченных полях.';
      subscriptionMessage.style.color = '#c62828';

      const firstInvalid = subscriptionForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = subscriptionFields.name.value.trim();
    const email = subscriptionFields.email.value.trim();

    // Имитация отправки через alert
    alert('Спасибо за подписку, ' + name + '!\n\nМы будем отправлять новости на ' + email + '.');

    // Вывод данных в блок под формой
    const resultText =
      '<strong>Вы подписаны на рассылку!</strong><br>' +
      'Имя: ' + name + '<br>' +
      'Email: ' + email + '<br>' +
      'Тематика: акции, новые коты, мероприятия коворкинга';

    subscriptionResult.innerHTML = resultText;
    subscriptionResult.classList.add('subscription-result--visible');

    subscriptionMessage.textContent = 'Вы успешно подписались на рассылку!';
    subscriptionMessage.style.color = '#28744b';

    // Сброс формы
    subscriptionForm.reset();
    Object.values(subscriptionFields).forEach(field => {
      field.setAttribute('aria-invalid', 'false');
    });
    document.querySelectorAll('#subscriptionForm .error').forEach(el => el.textContent = '');
  });
}

/* =========================================================================
   АНИМАЦИЯ: плавное появление секций при прокрутке (animate.css)
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  // Находим все секции, которые должны анимироваться
  const sections = document.querySelectorAll(
    '.about, .benefits, .cats, .menu, .events, .gallery, .news, .tariffs, .booking, .reviews, .contacts, .subscription'
  );

  // Добавляем базовый класс-заготовку каждой секции
  sections.forEach(section => {
    section.classList.add('animate-on-scroll');
  });

  // Создаём наблюдатель
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Добавляем классы animate.css: анимация + эффект fadeInUp
        entry.target.classList.add('animate__animated', 'animate__fadeInUp');
        // После появления перестаём наблюдать (анимация проигрывается один раз)
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15, // секция должна быть видна на 15%
    rootMargin: '0px 0px -50px 0px'
  });

  // Начинаем наблюдение за каждой секцией
  sections.forEach(section => {
    observer.observe(section);
  });
});