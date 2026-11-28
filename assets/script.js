(() => {
  const body = document.body;
  const html = document.documentElement;
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const bookingDialog = document.querySelector('#booking');
  const bookingForm = document.querySelector('[data-booking-form]');
  const serviceInput = document.querySelector('#booking-service');
  const durationSelect = document.querySelector('#booking-duration');
  const dateInput = document.querySelector('#booking-date');
  const status = document.querySelector('[data-form-status]');
  const bookingContacts = { whatsapp: '79997156651', sms: '+79997156651', telegram: 'https://t.me/Kk_Galant', vk: 'https://vk.ru/club130927678' };
  const channelButtons = document.querySelectorAll('[data-booking-channel]');
  const syncChannelLink = (channel) => {
    if (!channelLink) return;
    const links = { telegram: bookingContacts.telegram, vk: bookingContacts.vk };
    const labels = { telegram: 'Открыть Telegram', vk: 'Открыть ВКонтакте' };
    const url = links[channel];
    if (!url) {
      channelLink.hidden = true;
      return;
    }
    channelLink.href = url;
    channelLink.textContent = labels[channel];
    channelLink.hidden = false;
  };
  const copyBlock = document.querySelector('.booking-copy');
  const copyText = document.querySelector('#booking-message');
  const copyButton = document.querySelector('[data-booking-copy]');
  const channelLink = document.querySelector('[data-booking-channel-link]');

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if (open) {
      document.querySelector('[data-social-float]')?.classList.remove('is-open');
      document.querySelector('[data-social-toggle]')?.setAttribute('aria-expanded', 'false');
    }
  };

  menuToggle?.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false);
  });

  const themeKey = 'galant-theme';
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const applyTheme = (theme, persist) => {
    html.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
    if (persist) {
      try {
        localStorage.setItem(themeKey, theme);
      } catch (error) {}
    }
  };
  applyTheme(html.dataset.theme || 'light', false);
  themeToggle?.addEventListener('click', () => {
    applyTheme(html.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const handleSchemeChange = (event) => {
    let saved = null;
    try {
      saved = localStorage.getItem(themeKey);
    } catch (error) {}
    if (saved) return;
    applyTheme(event.matches ? 'dark' : 'light', false);
  };
  if (colorSchemeMedia.addEventListener) colorSchemeMedia.addEventListener('change', handleSchemeChange);
  else colorSchemeMedia.addListener(handleSchemeChange);

  const centerContacts = (behavior) => {
    if (location.hash !== '#location') return;
    const copy = document.querySelector('#location .location-copy');
    if (!copy) return;
    const rect = copy.getBoundingClientRect();
    const target = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
    window.scrollTo({ top: Math.max(0, target), behavior });
  };
  window.addEventListener('load', () => centerContacts('auto'), { once: true });
  window.addEventListener('hashchange', () => centerContacts('smooth'));

  const photoDialog = document.querySelector('#photo-viewer');
  const photoItems = Array.from(document.querySelectorAll('[data-photo]'));
  const photos = photoItems.map((item) => {
    const image = item.querySelector('img');
    return { src: image?.getAttribute('src') || '', alt: image?.alt || '' };
  });
  let photoIndex = 0;
  let photoPendingIndex = 0;
  let photoLastFocus = null;
  let photoSwapTimer = null;
  let photosPreloaded = false;

  const paintPhoto = (index) => {
    photoIndex = (index + photos.length) % photos.length;
    const image = photoDialog.querySelector('[data-photo-image]');
    if (image) {
      image.src = photos[photoIndex].src;
      image.alt = photos[photoIndex].alt;
    }
    const counter = photoDialog.querySelector('[data-photo-counter]');
    if (counter) counter.textContent = `${photoIndex + 1} / ${photos.length}`;
    const caption = photoDialog.querySelector('[data-photo-caption]');
    if (caption) caption.textContent = photos[photoIndex].alt;
  };

  const showPhoto = (index, instant = false) => {
    if (!photoDialog || !photos.length) return;
    const next = (index + photos.length) % photos.length;
    photoPendingIndex = next;
    window.clearTimeout(photoSwapTimer);
    photoSwapTimer = null;

    const image = photoDialog.querySelector('[data-photo-image]');
    const caption = photoDialog.querySelector('.photo-caption');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (instant || reduced || !image || !photoDialog.open) {
      image?.classList.remove('is-swapping');
      caption?.classList.remove('is-swapping');
      paintPhoto(next);
      return;
    }

    image.classList.add('is-swapping');
    caption?.classList.add('is-swapping');
    photoSwapTimer = window.setTimeout(() => {
      paintPhoto(next);
      void image.offsetWidth;
      image.classList.remove('is-swapping');
      caption?.classList.remove('is-swapping');
      photoSwapTimer = null;
    }, 170);
  };

  const stepPhoto = (delta) => {
    const base = photoSwapTimer ? photoPendingIndex : photoIndex;
    showPhoto(base + delta);
  };

  const closePhoto = () => {
    if (!photoDialog || !photoDialog.open || photoDialog.classList.contains('is-closing')) return;
    window.clearTimeout(photoSwapTimer);
    photoSwapTimer = null;
    photoDialog.querySelector('[data-photo-image]')?.classList.remove('is-swapping');
    photoDialog.querySelector('.photo-caption')?.classList.remove('is-swapping');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photoDialog.close();
      photoLastFocus?.focus();
      return;
    }
    photoDialog.classList.add('is-closing');
    window.setTimeout(() => {
      photoDialog.classList.remove('is-closing');
      photoDialog.close();
      photoLastFocus?.focus();
    }, 220);
  };

  photoItems.forEach((item, index) => {
    const open = () => {
      photoLastFocus = item;
      if (!photosPreloaded) {
        photosPreloaded = true;
        photos.forEach((photo) => {
          if (!photo.src) return;
          const preload = new Image();
          preload.src = photo.src;
        });
      }
      showPhoto(index, true);
      setMenu(false);
      if (typeof photoDialog.showModal === 'function') photoDialog.showModal();
      else photoDialog.setAttribute('open', '');
      window.setTimeout(() => photoDialog.querySelector('[data-photo-close]')?.focus(), 80);
    };
    item.addEventListener('click', open);
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
  });

  photoDialog?.querySelector('[data-photo-prev]')?.addEventListener('click', () => stepPhoto(-1));
  photoDialog?.querySelector('[data-photo-next]')?.addEventListener('click', () => stepPhoto(1));
  photoDialog?.querySelector('[data-photo-close]')?.addEventListener('click', closePhoto);
  photoDialog?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  photoDialog?.addEventListener('click', (event) => {
    if (event.target === photoDialog) closePhoto();
  });
  photoDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePhoto();
  });

  const socialFloat = document.querySelector('[data-social-float]');
  const socialToggle = document.querySelector('[data-social-toggle]');
  const setSocialOpen = (open) => {
    if (!socialFloat || !socialToggle) return;
    socialFloat.classList.toggle('is-open', open);
    socialToggle.setAttribute('aria-expanded', String(open));
  };
  socialToggle?.addEventListener('click', (event) => {
    event.stopPropagation();
    setSocialOpen(!socialFloat.classList.contains('is-open'));
    if (socialFloat.classList.contains('is-open')) setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (socialFloat?.classList.contains('is-open') && !socialFloat.contains(event.target)) setSocialOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && socialFloat?.classList.contains('is-open')) {
      setSocialOpen(false);
      socialToggle?.focus();
    }
  });
  socialFloat?.querySelectorAll('.social-panel a').forEach((link) => {
    link.addEventListener('click', () => setSocialOpen(false));
  });

  const toTop = document.querySelector('[data-to-top]');
  const updateToTop = () => {
    if (!toTop) return;
    toTop.classList.toggle('is-visible', window.scrollY > 500);
  };
  updateToTop();
  window.addEventListener('scroll', updateToTop, { passive: true });
  toTop?.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  let bookingCloseTimer = null;
  const closeBooking = () => {
    if (!bookingDialog || !bookingDialog.open || bookingDialog.classList.contains('is-closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bookingDialog.close();
      return;
    }
    bookingDialog.classList.add('is-closing');
    bookingCloseTimer = window.setTimeout(() => {
      bookingDialog.classList.remove('is-closing');
      bookingCloseTimer = null;
      bookingDialog.close();
    }, 220);
  };

  const openBooking = (service = '', duration = '') => {
    if (!bookingDialog) return;
    if (bookingCloseTimer) {
      window.clearTimeout(bookingCloseTimer);
      bookingCloseTimer = null;
      bookingDialog.classList.remove('is-closing');
    }
    if (bookingDialog.open) bookingDialog.close();
    if (copyBlock) copyBlock.hidden = true;
    syncChannelLink('whatsapp');
    if (serviceInput) serviceInput.value = service || 'Прогулка или тренировка';
    if (durationSelect) durationSelect.value = duration ? String(duration) : '';
    setMenu(false);
    if (typeof bookingDialog.showModal === 'function') bookingDialog.showModal();
    else bookingDialog.setAttribute('open', '');
    window.setTimeout(() => document.querySelector('#booking-name')?.focus(), 80);
  };

  document.querySelectorAll('[data-booking]').forEach((button) => {
    button.addEventListener('click', () => openBooking(button.dataset.booking, button.dataset.duration));
  });

  const storyDialog = document.querySelector('#dragon-story');
  const closeStory = () => {
    if (!storyDialog || !storyDialog.open || storyDialog.classList.contains('is-closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      storyDialog.close();
      return;
    }
    storyDialog.classList.add('is-closing');
    window.setTimeout(() => {
      storyDialog.classList.remove('is-closing');
      storyDialog.close();
    }, 220);
  };
  document.querySelectorAll('[data-dragon-open]').forEach((button) => {
    button.addEventListener('click', () => {
      setMenu(false);
      if (typeof storyDialog.showModal === 'function') storyDialog.showModal();
      else storyDialog.setAttribute('open', '');
      window.setTimeout(() => document.querySelector('[data-dragon-close]')?.focus(), 80);
    });
  });
  document.querySelectorAll('[data-dragon-close]').forEach((button) => {
    button.addEventListener('click', closeStory);
  });
  storyDialog?.addEventListener('click', (event) => {
    if (event.target === storyDialog) closeStory();
  });
  storyDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeStory();
  });
  storyDialog?.querySelectorAll('[data-booking]').forEach((button) => {
    button.addEventListener('click', closeStory);
  });

  document.querySelectorAll('[data-booking-close]').forEach((button) => {
    button.addEventListener('click', closeBooking);
  });
  bookingDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeBooking();
  });

  channelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      channelButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      syncChannelLink(btn.dataset.bookingChannel);
    });
  });

  copyButton?.addEventListener('click', () => {
    if (!copyText || !status) return;
    copyText.select();
    copyText.setSelectionRange(0, copyText.value.length);
    try {
      if (document.execCommand('copy')) {
        status.textContent = 'Текст скопирован — вставьте его в диалог.';
        return;
      }
    } catch (error) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(copyText.value).then(() => {
        status.textContent = 'Текст скопирован — вставьте его в диалог.';
      });
    }
  });

  bookingDialog?.addEventListener('click', (event) => {
    const bounds = bookingDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) closeBooking();
  });

  if (dateInput) {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    dateInput.min = new Date(today.getTime() - offset * 60000).toISOString().split('T')[0];
  }

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const formData = new FormData(bookingForm);
    const service = String(formData.get('service') || '').trim();
    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const duration = String(formData.get('duration') || '').trim();
    const date = String(formData.get('date') || '').trim();
    const comment = String(formData.get('comment') || '').trim();
    const durationLabels = {30: '30 минут', 60: '1 час', 90: '1,5 часа', 120: '2 часа', 240: '4 часа', 480: '8 часов'};
    const message = [
      'Здравствуйте! Хочу записаться в клуб Galant.',
      '',
      `Услуга: ${service}`,
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Продолжительность: ${durationLabels[duration] || duration}`,
      date ? `Желаемая дата: ${date}` : '',
      comment ? `Опыт и желаемый темп: ${comment}` : ''
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/79997156651?text=${encodeURIComponent(message)}`;
    let channel = 'whatsapp';
    channelButtons.forEach((btn) => {
      if (btn.classList.contains('is-active')) channel = btn.dataset.bookingChannel;
    });
    if (channel === 'whatsapp') {
      window.open(url, '_blank', 'noopener,noreferrer');
      if (status) status.textContent = 'Открываем WhatsApp для отправки заявки…';
    } else if (channel === 'sms') {
      window.open(`sms:${bookingContacts.sms}?body=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      if (status) status.textContent = 'Открываем SMS для отправки заявки…';
    } else {
      const channelLabel = channel === 'telegram' ? 'Telegram' : 'ВКонтакте';
      const link = channel === 'telegram' ? bookingContacts.telegram : bookingContacts.vk;
      if (!link) {
        if (status) status.textContent = `Ссылка на ${channelLabel} ещё не настроена на сайте.`;
        return;
      }
      if (copyText) copyText.value = message;
      if (copyBlock) copyBlock.hidden = false;
      window.open(link, '_blank', 'noopener,noreferrer');
      if (status) status.textContent = `Открываем ${channelLabel}. Скопируйте текст заявки и вставьте его в диалог.`;
      return;
    }
    window.setTimeout(() => {
      closeBooking();
      bookingForm.reset();
      if (status) status.textContent = '';
    }, 900);
  });

  document.querySelectorAll('[role="tablist"]').forEach((tabList) => {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const activate = (tab) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const offset = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(index + offset + tabs.length) % tabs.length];
        next.focus();
        activate(next);
      });
    });

    const tabByHash = { '#beginner': 'tab-beginner', '#experienced': 'tab-experienced' };
    const applyHash = () => {
      const tabId = tabByHash[location.hash];
      if (!tabId) return;
      const tab = document.getElementById(tabId);
      if (!tab) return;
      activate(tab);
      const anchor = document.getElementById('prices');
      if (anchor) anchor.scrollIntoView({ block: 'start' });
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
  });

  document.querySelectorAll('[data-reviews-track]').forEach((track) => {
    const move = (direction) => {
      const amount = Math.max(320, track.clientWidth * 0.78);
      track.scrollBy({ left: amount * direction, behavior: 'smooth' });
    };
    const scope = track.closest('.reviews-section') || track.parentElement;
    scope?.querySelector('[data-review-prev]')?.addEventListener('click', () => move(-1));
    scope?.querySelector('[data-review-next]')?.addEventListener('click', () => move(1));
  });

  document.querySelectorAll('[data-map-recenter]').forEach((button) => {
    button.addEventListener('click', () => {
      const frame = document.getElementById('map-frame');
      if (frame) frame.src = frame.src;
    });
  });

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.classList.add('is-ready');
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
})();
