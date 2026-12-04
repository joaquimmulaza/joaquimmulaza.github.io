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

const syncSidebarExpanded = function () {
  if (!sidebarBtn || !sidebar) return;
  const expanded = sidebar.classList.contains('active');
  sidebarBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
};

if (sidebarBtn && sidebar) {
  sidebarBtn.addEventListener('click', () => {
    elementToggleFunc(sidebar);
    syncSidebarExpanded();
  });
  syncSidebarExpanded();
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
  const key = normalizeFilterKey(selectedValue);

  for (let i = 0; i < filterItems.length; i++) {
    const item = filterItems[i];
    const show =
      key === 'todos' || key === item.dataset.category;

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
      const selectedValue = normalizeFilterKey(this.innerText);
      selectValue.innerText = this.innerText;
      elementToggleFunc(select);
      applyFilter(selectedValue, this.innerText);
    });
  }
}

let lastClickedBtn = filterBtn[0];

const normalizeFilterKey = function (value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
};

const FILTER_LABELS = {
  todos: 'Todos',
  aplicacoes: 'Aplicações',
  'desenvolvimento web': 'Desenvolvimento web',
};

const MAP_EMBED_SRC =
  'https://www.google.com/maps/d/u/0/embed?mid=1lEAFKWnV9iXI80mk4OyUOfLwWa4&msa=0&ie=UTF8&t=h&ll=-8.83833300000001%2C13.234444000000014&spn=0%2C0&output=embed&z=17';

const applyFilter = function (selectedValue, displayLabel) {
  const key = normalizeFilterKey(selectedValue);
  filterFunc(key);

  const label = displayLabel || FILTER_LABELS[key] || selectedValue;

  if (selectValue) {
    selectValue.innerText = label;
  }

  for (let i = 0; i < filterBtn.length; i++) {
    const isActive = normalizeFilterKey(filterBtn[i].innerText) === key;
    filterBtn[i].classList.toggle('active', isActive);
    if (isActive) {
      lastClickedBtn = filterBtn[i];
    }
  }
};

for (let i = 0; i < filterBtn.length; i++) {
  filterBtn[i].addEventListener('click', function () {
    applyFilter(normalizeFilterKey(this.innerText), this.innerText);
  });
}

// contact form
const form = document.querySelector('[data-form]');
const formInputs = document.querySelectorAll('[data-form-input]');
const formBtn = document.querySelector('[data-form-btn]');

const formStatus = document.querySelector('[data-form-status]');

const updateFormStatus = function () {
  if (!form || !formBtn) return;

  const missing = [];

  for (let i = 0; i < formInputs.length; i++) {
    const input = formInputs[i];
    if (input.validity.valid) continue;

    if (input.id === 'contact-fullname' || input.name === 'fullname') {
      missing.push('nome completo');
    } else if (input.id === 'contact-email' || input.name === 'email') {
      missing.push('email válido');
    } else if (input.id === 'contact-message' || input.name === 'message') {
      missing.push('mensagem');
    }
  }

  if (form.checkValidity()) {
    formBtn.removeAttribute('disabled');
    if (formStatus) formStatus.textContent = '';
  } else {
    formBtn.setAttribute('disabled', '');
    if (formStatus) {
      formStatus.textContent =
        missing.length > 0
          ? `Preencha: ${missing.join(', ')}.`
          : 'Preencha todos os campos obrigatórios.';
    }
  }
};

if (form && formBtn) {
  for (let i = 0; i < formInputs.length; i++) {
    formInputs[i].addEventListener('input', updateFormStatus);
  }
  updateFormStatus();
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
  let nextPage = null;

  for (let j = 0; j < pages.length; j++) {
    const isMatch = targetPageName === pages[j].dataset.page;
    if (isMatch) {
      nextPage = pages[j];
    }
    pages[j].classList.toggle('active', isMatch);
    navigationLinks[j].classList.toggle('active', isMatch);
  }

  if (nextPage) {
    document.dispatchEvent(
      new CustomEvent('portfolio:page-change', { detail: { page: nextPage } })
    );
  }

  if (clickedLink) {
    updateNavIndicator(clickedLink);
  }

  window.scrollTo(0, 0);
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

const findNavLinkByPage = function (pageName) {
  for (let i = 0; i < navigationLinks.length; i++) {
    if (navigationLinks[i].textContent.trim().toLowerCase() === pageName) {
      return navigationLinks[i];
    }
  }
  return null;
};

for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener('click', function () {
    const targetPageName = this.textContent.trim().toLowerCase();
    setActivePage(targetPageName, this);
  });
}

// service cards → Projetos + filter (#2) — never navigate to an empty grid
const populatedCategories = new Set();

for (let i = 0; i < filterItems.length; i++) {
  const category = filterItems[i].dataset.category;
  if (category) {
    populatedCategories.add(category);
  }
}

const resolveServiceFilter = function (button) {
  const candidates = [button.dataset.serviceNav];

  if (button.dataset.serviceFallback) {
    const fallbacks = button.dataset.serviceFallback.split(',');

    for (let j = 0; j < fallbacks.length; j++) {
      const trimmed = fallbacks[j].trim();
      if (trimmed) {
        candidates.push(trimmed);
      }
    }
  }

  for (let k = 0; k < candidates.length; k++) {
    if (populatedCategories.has(candidates[k])) {
      return candidates[k];
    }
  }

  return null;
};

const serviceNavButtons = document.querySelectorAll('[data-service-nav]');

for (let i = 0; i < serviceNavButtons.length; i++) {
  const button = serviceNavButtons[i];
  const resolvedFilter = resolveServiceFilter(button);

  if (!resolvedFilter) {
    const staticCard = document.createElement('div');
    staticCard.className = button.className + ' service-card-btn--inactive';
    staticCard.innerHTML = button.innerHTML;
    button.replaceWith(staticCard);
    continue;
  }

  button.dataset.serviceFilterResolved = resolvedFilter;

  button.addEventListener('click', function () {
    const filterValue = this.dataset.serviceFilterResolved;
    const projectsNav = findNavLinkByPage('projetos');

    if (projectsNav) {
      setActivePage('projetos', projectsNav);
    }

    applyFilter(filterValue, FILTER_LABELS[filterValue]);
  });
}

// shared portfolio dialog — image preview (#1) + project detail (#3)
const portfolioDialog = document.querySelector('[data-portfolio-dialog]');
const dialogPanel = document.querySelector('[data-dialog-panel]');
const dialogCloseBtn = document.querySelector('[data-dialog-close]');
const DIALOG_EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const DIALOG_EASE_IN = 'cubic-bezier(0.55, 0, 1, 0.45)';
const dialogImg = document.querySelector('[data-dialog-img]');
const dialogBody = document.querySelector('[data-dialog-body]');
const dialogTitle = document.querySelector('[data-dialog-title]');
const dialogStack = document.querySelector('[data-dialog-stack]');
const dialogDesc = document.querySelector('[data-dialog-desc]');
const dialogLive = document.querySelector('[data-dialog-live]');
const dialogCode = document.querySelector('[data-dialog-code]');

let dialogReturnFocus = null;

const finishDialogClose = function () {
  if (!portfolioDialog) {
    return;
  }

  if (portfolioDialog.open) {
    portfolioDialog.close();
  }

  portfolioDialog.classList.remove('portfolio-dialog--image');

  if (dialogReturnFocus && typeof dialogReturnFocus.focus === 'function') {
    dialogReturnFocus.focus();
  }

  dialogReturnFocus = null;
};

const closePortfolioDialog = function () {
  if (!portfolioDialog || !portfolioDialog.open) {
    return;
  }

  if (prefersReducedMotion || !dialogPanel || typeof dialogPanel.animate !== 'function') {
    finishDialogClose();
    return;
  }

  const animation = dialogPanel.animate(
    [
      { opacity: 1, transform: 'scale(1) translateY(0)' },
      { opacity: 0, transform: 'scale(0.97) translateY(10px)' },
    ],
    { duration: 180, easing: DIALOG_EASE_IN, fill: 'both' }
  );

  animation.onfinish = finishDialogClose;
};

const openPortfolioDialog = function () {
  if (!portfolioDialog) {
    return;
  }

  if (typeof portfolioDialog.showModal === 'function') {
    portfolioDialog.showModal();
  }

  if (!prefersReducedMotion && dialogPanel && typeof dialogPanel.animate === 'function') {
    dialogPanel.animate(
      [
        { opacity: 0, transform: 'scale(0.94) translateY(16px)' },
        { opacity: 1, transform: 'scale(1) translateY(0)' },
      ],
      { duration: 320, easing: DIALOG_EASE_OUT, fill: 'both' }
    );
  }

  dialogCloseBtn.focus();
};

const openImagePreview = function (img, trigger) {
  if (!img || !portfolioDialog) {
    return;
  }

  dialogReturnFocus = trigger;
  dialogBody.hidden = true;
  dialogImg.src = img.currentSrc || img.src;
  dialogImg.alt = img.alt || '';

  portfolioDialog.classList.add('portfolio-dialog--image');
  portfolioDialog.removeAttribute('aria-labelledby');
  portfolioDialog.setAttribute('aria-label', img.alt || 'Pré-visualização da imagem');

  openPortfolioDialog();
};

const openProjectDetail = function (projectItem, trigger) {
  if (!projectItem || !portfolioDialog) {
    return;
  }

  const img = projectItem.querySelector('.project-img img');
  const titleEl = projectItem.querySelector('.project-title');
  const categoryEl = projectItem.querySelector('.project-category');

  const liveUrl = projectItem.dataset.liveUrl || '';
  const codeUrl = projectItem.dataset.codeUrl || '';
  const desc = projectItem.dataset.projectDesc || '';

  dialogReturnFocus = trigger;
  dialogBody.hidden = false;

  if (img) {
    dialogImg.src = img.currentSrc || img.src;
    dialogImg.alt = img.alt || '';
  }

  dialogTitle.textContent = titleEl ? titleEl.textContent.trim() : '';
  dialogStack.textContent = categoryEl ? categoryEl.textContent.trim() : '';
  dialogDesc.textContent = desc;

  if (liveUrl) {
    dialogLive.href = liveUrl;
    dialogLive.hidden = false;
  } else {
    dialogLive.hidden = true;
  }

  if (codeUrl) {
    dialogCode.href = codeUrl;
    dialogCode.hidden = false;
  } else {
    dialogCode.hidden = true;
  }

  portfolioDialog.classList.remove('portfolio-dialog--image');
  portfolioDialog.removeAttribute('aria-label');
  portfolioDialog.setAttribute('aria-labelledby', 'portfolio-dialog-title');

  openPortfolioDialog();
};

if (portfolioDialog) {
  portfolioDialog.addEventListener('cancel', function (event) {
    event.preventDefault();
    closePortfolioDialog();
  });

  portfolioDialog.addEventListener('click', function (event) {
    if (event.target === portfolioDialog) {
      closePortfolioDialog();
    }
  });

  portfolioDialog.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePortfolioDialog();
      return;
    }

    if (event.key !== 'Tab' || !portfolioDialog.open) {
      return;
    }

    const focusable = portfolioDialog.querySelectorAll(
      'button:not([disabled]):not([hidden]), a[href]:not([hidden])'
    );

    if (!focusable.length) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

if (dialogCloseBtn) {
  dialogCloseBtn.addEventListener('click', closePortfolioDialog);
}

const projectOpenButtons = document.querySelectorAll('[data-project-open]');

for (let i = 0; i < projectOpenButtons.length; i++) {
  projectOpenButtons[i].addEventListener('click', function () {
    const projectItem = this.closest('[data-filter-item]');
    openProjectDetail(projectItem, this);
  });
}

const projectPreviewButtons = document.querySelectorAll('[data-project-preview]');

for (let i = 0; i < projectPreviewButtons.length; i++) {
  projectPreviewButtons[i].addEventListener('click', function (event) {
    event.stopPropagation();
    const projectItem = this.closest('[data-filter-item]');
    const img = projectItem ? projectItem.querySelector('.project-img img') : null;
    openImagePreview(img, this);
  });
}

const heroNavButtons = document.querySelectorAll('[data-hero-nav]');

for (let i = 0; i < heroNavButtons.length; i++) {
  heroNavButtons[i].addEventListener('click', function () {
    const pageName = this.dataset.heroNav;
    const navLink = findNavLinkByPage(pageName);

    if (navLink) {
      setActivePage(pageName, navLink);
    }
  });
}

const mapLoadBtn = document.querySelector('[data-map-load]');
const mapFacade = document.querySelector('[data-map-facade]');
const mapEmbedFigure = document.querySelector('[data-map-embed]');
const mapIframe = document.querySelector('[data-map-iframe]');

if (mapLoadBtn && mapIframe && mapEmbedFigure && mapFacade) {
  mapLoadBtn.addEventListener('click', function () {
    if (!mapIframe.src) {
      mapIframe.src = MAP_EMBED_SRC;
    }

    mapFacade.hidden = true;
    mapEmbedFigure.hidden = false;
  });
}