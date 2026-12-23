'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initAccordions();
  initSmoothScroll();
  initSlider();
  initArtModal();
  initAnimations();
  restoreLastAccordion();
});

// --- 1. Аккордеоны (делегирование событий + aria-expanded) ---
function initAccordions() {
  document.addEventListener('click', (event) => {
    const header = event.target.closest('.accordion-header');
    if (!header) return;

    const item = header.closest('.accordion-item');
    if (!item) return;

    const isExpanded = item.classList.toggle('active');
    header.setAttribute('aria-expanded', String(isExpanded));

    const titleText = header.querySelector('span')?.textContent?.trim() || '';
    saveLastAccordion(isExpanded ? titleText : '');
  });
}

function saveLastAccordion(title) {
  try {
    if (title) {
      localStorage.setItem('portfolio_last_accordion', title);
    } else {
      localStorage.removeItem('portfolio_last_accordion');
    }
  } catch (error) {
    // Игнорируем ошибки доступа к localStorage (например, приватный режим)
  }
}

function restoreLastAccordion() {
  try {
    const savedTitle = localStorage.getItem('portfolio_last_accordion');
    if (!savedTitle) return;

    const headers = document.querySelectorAll('.accordion-header');
    headers.forEach((header) => {
      const titleText = header.querySelector('span')?.textContent?.trim();
      if (titleText === savedTitle) {
        const item = header.closest('.accordion-item');
        if (item) {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
        }
      }
    });
  } catch (error) {
    // Безопасный фолбэк без падения скрипта
  }
}

// --- 2. Плавный скролл по якорям ---
function initSmoothScroll() {
  const nav = document.querySelector('.top-nav');
  if (!nav) return;

  nav.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href');
    const targetElement = targetId ? document.querySelector(targetId) : null;
    if (!targetElement) return;

    event.preventDefault();
    targetElement.scrollIntoView({ behavior: 'smooth' });
  });
}

// --- 3. Слайдер галереи ---
function initSlider() {
  const track = document.getElementById('sliderTrack');
  const prevBtn = document.getElementById('slidePrev');
  const nextBtn = document.getElementById('slideNext');
  if (!track || !prevBtn || !nextBtn) return;

  let currentIndex = 0;

  const getVisibleCount = () => {
    if (window.innerWidth <= 480) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };

  const getMaxIndex = () => {
    const totalItems = track.querySelectorAll('.slider-item').length;
    return Math.max(0, totalItems - getVisibleCount());
  };

  const updateSlider = () => {
    const item = track.querySelector('.slider-item');
    if (!item) return;

    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) {
      currentIndex = maxIndex;
    }

    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.gap) || 20;
    const offset = (item.offsetWidth + gap) * currentIndex;

    track.style.transform = `translateX(-${offset}px)`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= maxIndex;
  };

  nextBtn.addEventListener('click', () => {
    if (currentIndex < getMaxIndex()) {
      currentIndex += 1;
      updateSlider();
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      updateSlider();
    }
  });

  window.addEventListener('resize', updateSlider);
  updateSlider();
}

// --- 4. Модальное окно просмотра работ (3-й интерактивный элемент) ---
function initArtModal() {
  const gallery = document.getElementById('works');
  if (!gallery) return;

  const modal = document.createElement('div');
  modal.className = 'art-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="art-modal__backdrop" data-modal-close></div>
    <div class="art-modal__dialog">
      <button type="button" class="art-modal__close" aria-label="Закрыть просмотр" data-modal-close>&times;</button>
      <img class="art-modal__img" src="" alt="">
      <p class="art-modal__caption"></p>
    </div>
  `;
  document.body.appendChild(modal);

  const modalImg = modal.querySelector('.art-modal__img');
  const modalCaption = modal.querySelector('.art-modal__caption');
  const closeBtn = modal.querySelector('.art-modal__close');
  let lastFocusedElement = null;

  const openModal = (img) => {
    lastFocusedElement = document.activeElement;
    modalImg.src = img.currentSrc || img.src;
    modalImg.alt = img.alt || 'Просмотр работы';
    modalCaption.textContent = img.alt || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeModal = () => {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalImg.src = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  gallery.addEventListener('click', (event) => {
    const img = event.target.closest('.art-item img, .slider-card img');
    if (!img) return;
    openModal(img);
  });

  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
    }
  });
}

// --- 5. Анимации GSAP ---
function initAnimations() {
  if (typeof window.gsap === 'undefined') return;

  const { gsap, ScrollTrigger } = window;
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  gsap.from('.hero-section .main-title, .hero-content > div', {
    y: 24,
    opacity: 0,
    duration: 0.7,
    stagger: 0.12,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
  });

  if (ScrollTrigger) {
    gsap.utils.toArray('.info-section, .gallery-section, .contacts-section').forEach((section) => {
      gsap.from(section, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      });
    });
  }
}