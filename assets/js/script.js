'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// First visit this session: one subtle entrance (not on every navigation)
if (!prefersReducedMotion && !sessionStorage.getItem('jm-portfolio-intro')) {
  document.documentElement.classList.add('intro-pending');
  sessionStorage.setItem('jm-portfolio-intro', '1');
}

requestAnimationFrame(() => {
  document.documentElement.classList.add('is-ready');
});

const elementToggleFunc = function (elem) {
  elem.classList.toggle('active');
};

// sidebar
const sidebar = document.querySelector('[data-sidebar]');
const sidebarBtn = document.querySelector('[data-sidebar-btn]');

if (sidebarBtn && sidebar) {
  sidebarBtn.addEventListener('click', () => elementToggleFunc(sidebar));
}

// testimonials modal (kept for template compatibility)
const testimonialsItem = document.querySelectorAll('[data-testimonials-item]');
const modalContainer = document.querySelector('[data-modal-container]');
const modalCloseBtn = document.querySelector('[data-modal-close-btn]');
const overlay = document.querySelector('[data-overlay]');
const modalImg = document.querySelector('[data-modal-img]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalText = document.querySelector('[data-modal-text]');

const testimonialsModalFunc = function () {
  modalContainer.classList.toggle('active');
  overlay.classList.toggle('active');
};

if (modalImg && modalTitle && modalText) {
  for (let i = 0; i < testimonialsItem.length; i++) {
    testimonialsItem[i].addEventListener('click', function () {
      const avatar = this.querySelector('[data-testimonials-avatar]');
      if (!avatar) return;

      modalImg.src = avatar.src;
      modalImg.alt = avatar.alt;
      modalTitle.innerHTML = this.querySelector('[data-testimonials-title]').innerHTML;
      modalText.innerHTML = this.querySelector('[data-testimonials-text]').innerHTML;
      testimonialsModalFunc();
    });
  }
}

if (modalCloseBtn) modalCloseBtn.addEventListener('click', testimonialsModalFunc);
if (overlay) overlay.addEventListener('click', testimonialsModalFunc);

// filter select
const select = document.querySelector('[data-select]');
const selectItems = document.querySelectorAll('[data-select-item]');
const selectValue = document.querySelector('[data-selecct-value]');
const filterBtn = document.querySelectorAll('[data-filter-btn]');
const filterItems = document.querySelectorAll('[data-filter-item]');

if (select) {
  select.addEventListener('click', function () {
    elementToggleFunc(this);
  });
}

const filterFunc = function (selectedValue) {
  for (let i = 0; i < filterItems.length; i++) {
    const item = filterItems[i];
    const show =
      selectedValue === 'todos' || selectedValue === item.dataset.category;

    if (show) {
      if (!item.classList.contains('active')) {
        item.classList.remove('filter-out');
        item.classList.add('active');
        if (!prefersReducedMotion) {
          item.classList.add('filter-in');
          item.addEventListener(
            'animationend',
            () => item.classList.remove('filter-in'),
            { once: true }
          );
        }
      }
    } else {
      item.classList.remove('active', 'filter-in');
      item.classList.add('filter-out');
    }
  }
};

if (selectItems.length && selectValue && select) {
  for (let i = 0; i < selectItems.length; i++) {
    selectItems[i].addEventListener('click', function () {
      const selectedValue = this.innerText.toLowerCase();
      selectValue.innerText = this.innerText;
      elementToggleFunc(select);
      filterFunc(selectedValue);
    });
  }
}

let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {
  filterBtn[i].addEventListener('click', function () {
    const selectedValue = this.innerText.toLowerCase();
    if (selectValue) selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    if (lastClickedBtn) lastClickedBtn.classList.remove('active');
    this.classList.add('active');
    lastClickedBtn = this;
  });
}

// contact form
const form = document.querySelector('[data-form]');
const formInputs = document.querySelectorAll('[data-form-input]');
const formBtn = document.querySelector('[data-form-btn]');

if (form && formBtn) {
  for (let i = 0; i < formInputs.length; i++) {
    formInputs[i].addEventListener('input', function () {
      if (form.checkValidity()) {
        formBtn.removeAttribute('disabled');
      } else {
        formBtn.setAttribute('disabled', '');
      }
    });
  }
}

// navigation — instant swap (high frequency); sliding indicator only
const navigationLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');
const navIndicator = document.querySelector('[data-nav-indicator]');

const updateNavIndicator = function (activeLink) {
  if (!navIndicator || !activeLink || prefersReducedMotion) return;

  const navbar = activeLink.closest('.navbar');
  if (!navbar) return;

  const navRect = navbar.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();

  navIndicator.style.width = `${linkRect.width}px`;
  navIndicator.style.height = `${linkRect.height}px`;
  navIndicator.style.transform = `translate(${linkRect.left - navRect.left}px, ${linkRect.top - navRect.top}px)`;
  navIndicator.style.opacity = '1';
};

const setActivePage = function (targetPageName, clickedLink) {
  for (let j = 0; j < pages.length; j++) {
    const isMatch = targetPageName === pages[j].dataset.page;
    pages[j].classList.toggle('active', isMatch);
    navigationLinks[j].classList.toggle('active', isMatch);
  }

  if (clickedLink) {
    updateNavIndicator(clickedLink);
  }

  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'instant' });
};

const initialNav = document.querySelector('[data-nav-link].active');
if (initialNav) {
  requestAnimationFrame(() => updateNavIndicator(initialNav));
}

window.addEventListener(
  'resize',
  () => {
    const current = document.querySelector('[data-nav-link].active');
    if (current) updateNavIndicator(current);
  },
  { passive: true }
);

for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener('click', function () {
    const targetPageName = this.textContent.trim().toLowerCase();
    setActivePage(targetPageName, this);
  });
}