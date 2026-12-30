/* ==========================================================================
   C.A.T – Commerce Aliment Tangara | Script principal
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, ctx) => (ctx || document).querySelector(selector);
  const $$ = (selector, ctx) => Array.from((ctx || document).querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_NUMBER = '22370095353';
  const CONTACT_EMAIL = 'contact@cat-mali.com';

  /* ------------------------------------------------------------------------
     Header (ombre au scroll) + bouton retour en haut
     ------------------------------------------------------------------------ */
  const header = $('#site-header');
  const toTop = $('#to-top');

  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 650);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     Menu latéral (drawer)
     ------------------------------------------------------------------------ */
  const burger = $('#burger');
  const sideMenu = $('#side-menu');
  const menuOverlay = $('#menu-overlay');
  const menuClose = $('#menu-close');
  let lastFocused = null;

  function openMenu() {
    if (!sideMenu) return;
    lastFocused = document.activeElement;
    sideMenu.classList.add('is-open');
    if (menuOverlay) menuOverlay.classList.add('is-open');
    sideMenu.setAttribute('aria-hidden', 'false');
    if (burger) {
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Fermer le menu');
    }
    document.body.classList.add('no-scroll');
    if (menuClose) menuClose.focus();
  }

  function closeMenu(returnFocus) {
    if (!sideMenu || !sideMenu.classList.contains('is-open')) return;
    sideMenu.classList.remove('is-open');
    if (menuOverlay) menuOverlay.classList.remove('is-open');
    sideMenu.setAttribute('aria-hidden', 'true');
    if (burger) {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Ouvrir le menu');
    }
    document.body.classList.remove('no-scroll');
    if (returnFocus !== false && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (burger && sideMenu) {
    burger.addEventListener('click', () => {
      if (sideMenu.classList.contains('is-open')) closeMenu();
      else openMenu();
    });
  }
  if (menuClose) menuClose.addEventListener('click', () => closeMenu());
  if (menuOverlay) menuOverlay.addEventListener('click', () => closeMenu());

  $$('.side-menu a').forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (!sideMenu || !sideMenu.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      closeMenu();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = $$('a[href], button:not([disabled])', sideMenu);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Recherche instantanée (hero)
     ------------------------------------------------------------------------ */
  const searchForm = $('#search-form');
  const searchInput = $('#search-input');
  const searchResults = $('#search-results');

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const searchIndex = [];
  if (searchResults) {
    $$('[data-search]').forEach((el) => {
      const kind = el.dataset.search;
      let title = '';
      let category = '';
      let haystack = '';

      if (kind === 'section') {
        const heading = $('h2', el);
        title = el.dataset.searchTitle || (heading ? heading.textContent.trim() : '');
        category = 'Section';
        const subtitleEl = $('.subtitle', el);
        haystack = [title, subtitleEl ? subtitleEl.textContent : '', el.dataset.keywords || ''].join(' ');
      } else {
        const heading = $('h3', el);
        title = heading ? heading.textContent.trim() : '';
        category = kind === 'product' ? 'Produit'
          : kind === 'service' ? 'Service'
          : kind === 'store' ? 'Point de vente'
          : 'Contenu';
        haystack = [title, el.dataset.keywords || '', el.textContent].join(' ');
      }

      if (title) {
        searchIndex.push({ el, kind, title, category, norm: normalize(haystack) });
      }
    });
  }

  let activeIndex = -1;
  let currentResults = [];

  function closeSearch() {
    if (!searchResults || !searchInput) return;
    searchResults.hidden = true;
    searchResults.innerHTML = '';
    searchInput.setAttribute('aria-expanded', 'false');
    searchInput.removeAttribute('aria-activedescendant');
    activeIndex = -1;
    currentResults = [];
  }

  function setActiveResult(index) {
    if (!searchResults || !currentResults.length) return;
    activeIndex = (index + currentResults.length) % currentResults.length;
    $$('li', searchResults).forEach((li, i) => {
      const isActive = i === activeIndex;
      li.classList.toggle('is-active', isActive);
      const btn = $('button', li);
      if (btn) btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) searchInput.setAttribute('aria-activedescendant', 'search-opt-' + i);
    });
  }

  function selectResult(item) {
    if (!item) return;
    closeSearch();
    if (searchForm) searchForm.reset();

    item.el.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: item.kind === 'section' ? 'start' : 'center'
    });
    item.el.classList.remove('search-hit');
    void item.el.offsetWidth;
    item.el.classList.add('search-hit');
    window.setTimeout(() => item.el.classList.remove('search-hit'), 3200);
  }

  function renderResults(rawQuery) {
    if (!searchResults || !searchInput) return;
    const query = normalize(rawQuery);
    if (query.length < 2) {
      closeSearch();
      return;
    }

    const terms = query.split(' ').filter(Boolean);
    currentResults = searchIndex
      .filter((item) => terms.every((term) => item.norm.includes(term)))
      .slice(0, 8);

    searchResults.innerHTML = '';
    activeIndex = -1;
    searchInput.removeAttribute('aria-activedescendant');

    if (!currentResults.length) {
      const empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = 'Aucun résultat pour « ' + rawQuery.trim() + ' »';
      searchResults.appendChild(empty);
    } else {
      currentResults.forEach((item, index) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'presentation');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'search-opt-' + index;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', 'false');

        const title = document.createElement('span');
        title.className = 'sr-title';
        title.textContent = item.title;

        const cat = document.createElement('span');
        cat.className = 'sr-cat';
        cat.textContent = item.category;

        btn.appendChild(title);
        btn.appendChild(cat);
        btn.addEventListener('click', () => selectResult(item));
        btn.addEventListener('mousemove', () => {
          if (activeIndex !== index) setActiveResult(index);
        });

        li.appendChild(btn);
        searchResults.appendChild(li);
      });
    }

    searchResults.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
  }

  if (searchInput && searchForm) {
    searchInput.addEventListener('input', () => renderResults(searchInput.value));
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length >= 2) renderResults(searchInput.value);
    });

    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (searchResults && searchResults.hidden) renderResults(searchInput.value);
      if (currentResults.length) {
        selectResult(currentResults[activeIndex >= 0 ? activeIndex : 0]);
      }
    });

    searchInput.addEventListener('keydown', (event) => {
      if (!searchResults || searchResults.hidden) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveResult(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveResult(activeIndex - 1);
      } else if (event.key === 'Escape') {
        closeSearch();
      }
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.hero-search-wrap')) closeSearch();
    });
  }

  /* ------------------------------------------------------------------------
     Diaporama « Nos produits en actualité »
     ------------------------------------------------------------------------ */
  const slideshow = $('[data-slideshow]');
  if (slideshow) {
    const slides = $$('.slide', slideshow);
    const dotsWrap = $('.slide-dots', slideshow);
    const prevBtn = $('.slide-nav--prev', slideshow);
    const nextBtn = $('.slide-nav--next', slideshow);
    let current = 0;
    let timer = null;
    let paused = false;

    const dots = slides.map((slide, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slide-dot';
      dot.setAttribute('aria-label', 'Afficher : ' + (slide.dataset.title || 'produit ' + (index + 1)));
      dot.addEventListener('click', () => {
        goTo(index);
        restart();
      });
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    function stopAuto() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion) return;
      timer = window.setInterval(() => {
        if (!paused && !document.hidden) goTo(current + 1);
      }, 4500);
    }

    function restart() { startAuto(); }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); restart(); });

    slideshow.addEventListener('mouseenter', () => { paused = true; });
    slideshow.addEventListener('mouseleave', () => { paused = false; });
    slideshow.addEventListener('focusin', () => { paused = true; });
    slideshow.addEventListener('focusout', () => { paused = false; });

    slideshow.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { goTo(current - 1); restart(); }
      else if (event.key === 'ArrowRight') { goTo(current + 1); restart(); }
    });

    let touchStartX = null;
    slideshow.addEventListener('touchstart', (event) => {
      touchStartX = event.touches[0].clientX;
    }, { passive: true });
    slideshow.addEventListener('touchend', (event) => {
      if (touchStartX === null) return;
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        goTo(current + (delta < 0 ? 1 : -1));
        restart();
      }
      touchStartX = null;
    }, { passive: true });

    goTo(0);
    startAuto();
  }

  /* ------------------------------------------------------------------------
     Apparition au scroll
     ------------------------------------------------------------------------ */
  $$('[data-stagger]').forEach((parent) => {
    $$('.reveal', parent).forEach((el, index) => {
      el.style.transitionDelay = Math.min(index, 7) * 70 + 'ms';
    });
  });

  const revealEls = $$('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const finishReveal = (el) => {
        el.classList.remove('reveal', 'is-visible');
        el.style.transitionDelay = '';
      };

      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          el.classList.add('is-visible');

          let done = false;
          const complete = () => {
            if (done) return;
            done = true;
            finishReveal(el);
          };
          el.addEventListener('transitionend', (event) => {
            if (event.target === el) complete();
          }, { once: true });
          window.setTimeout(complete, 1400);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.remove('reveal'));
    }
  }

  /* ------------------------------------------------------------------------
     Compteur (statistiques)
     ------------------------------------------------------------------------ */
  const counters = $$('[data-count]');
  if (counters.length) {
    const runCounter = (el) => {
      const target = parseInt(el.dataset.count, 10);
      if (isNaN(target)) return;
      if (reduceMotion) {
        el.textContent = String(target);
        return;
      }
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window && !reduceMotion) {
      const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          runCounter(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach((el) => {
        el.textContent = '0';
        counterObserver.observe(el);
      });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ------------------------------------------------------------------------
     Vidéos (conseils, actualités, témoignage)
     ------------------------------------------------------------------------ */
  function formatDuration(seconds) {
    if (!isFinite(seconds) || seconds <= 0) return 'Vidéo';
    if (seconds < 60) return Math.round(seconds) + ' s';
    const minutes = Math.floor(seconds / 60);
    const rest = Math.round(seconds % 60);
    if (rest === 0) return minutes + ' min';
    if (rest === 60) return (minutes + 1) + ' min';
    return minutes + ' min ' + rest + ' s';
  }

  $$('[data-video]').forEach((wrap) => {
    const video = $('video', wrap);
    const playBtn = $('.video-play', wrap);
    if (!video || !playBtn) return;

    const card = wrap.closest('.video-card') || wrap.closest('.testimonial-card') || wrap.parentElement;
    const durationEls = card ? $$('[data-duration]', card) : [];

    video.addEventListener('loadedmetadata', () => {
      if (durationEls.length) {
        durationEls.forEach((el) => { el.textContent = formatDuration(video.duration); });
      }
      // Force l'affichage de la première image comme vignette
      if (video.currentTime === 0 && isFinite(video.duration) && video.duration > 0.2) {
        try { video.currentTime = 0.1; } catch (err) { /* ignoré */ }
      }
    });
    video.addEventListener('durationchange', () => {
      if (durationEls.length) {
        durationEls.forEach((el) => { el.textContent = formatDuration(video.duration); });
      }
    });

    const playVideo = () => {
      wrap.classList.add('is-playing');
      if (wrap.hasAttribute('data-autoplay-muted')) video.muted = true;
      video.controls = true;
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          // Si la lecture avec son est bloquée par le navigateur, on relance en mode muet
          video.muted = true;
          const retry = video.play();
          if (retry && typeof retry.catch === 'function') {
            retry.catch(() => {
              wrap.classList.remove('is-playing');
              video.controls = false;
            });
          }
        });
      }
    };

    playBtn.addEventListener('click', playVideo);
    video.addEventListener('ended', () => {
      wrap.classList.remove('is-playing');
    });
  });

  $$('[data-play-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.video-card');
      if (!card) return;
      const wrap = $('[data-video]', card);
      if (!wrap) return;
      const video = $('video', wrap);
      const playBtn = $('.video-play', wrap);
      if (wrap.classList.contains('is-playing') && video) {
        if (video.paused) video.play();
        else video.pause();
      } else if (playBtn) {
        playBtn.click();
      }
    });
  });

  const testimonialsMore = $('#testimonials-more');
  if (testimonialsMore) {
    testimonialsMore.addEventListener('click', () => {
      const wrap = $('#testimonial-video');
      if (!wrap) return;
      wrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      if (!wrap.classList.contains('is-playing')) {
        const playBtn = $('.video-play', wrap);
        if (playBtn) playBtn.click();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Galerie : voir plus / lightbox
     ------------------------------------------------------------------------ */
  const galleryToggle = $('#gallery-toggle');
  const galleryMore = $('#gallery-more');
  if (galleryToggle && galleryMore) {
    galleryToggle.addEventListener('click', () => {
      const expanded = galleryToggle.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      galleryToggle.setAttribute('aria-expanded', String(next));
      galleryToggle.textContent = next ? 'Voir moins' : 'Voir toute la galerie';
      galleryMore.hidden = !next;
      if (next) {
        galleryMore.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }

  const galleryItems = $$('[data-gallery]');
  const lightbox = $('#lightbox');
  if (galleryItems.length && lightbox) {
    const lbImg = $('.lightbox-img', lightbox);
    const lbCaption = $('.lightbox-caption', lightbox);
    const lbCounter = $('.lightbox-counter', lightbox);
    const lbClose = $('.lightbox-close', lightbox);
    const lbPrev = $('.lightbox-prev', lightbox);
    const lbNext = $('.lightbox-next', lightbox);
    let lbIndex = 0;
    let lbTrigger = null;

    function renderLightbox() {
      const item = galleryItems[lbIndex];
      const img = $('img', item);
      if (!img || !lbImg) return;
      lbImg.src = item.dataset.full || img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      if (lbCaption) lbCaption.textContent = item.dataset.caption || img.alt || '';
      if (lbCounter) lbCounter.textContent = (lbIndex + 1) + ' / ' + galleryItems.length;
    }

    function openLightbox(index, trigger) {
      lbIndex = index;
      lbTrigger = trigger || null;
      renderLightbox();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      if (lbTrigger && typeof lbTrigger.focus === 'function') lbTrigger.focus();
    }

    function stepLightbox(direction) {
      lbIndex = (lbIndex + direction + galleryItems.length) % galleryItems.length;
      renderLightbox();
    }

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index, item));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (event.key === 'Tab') {
        const focusables = $$('button', lightbox);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Pré-remplissage du message depuis un service
     ------------------------------------------------------------------------ */
  const messageInput = $('#message');
  const nameInput = $('#name');
  const contactInput = $('#contact-info');
  const form = $('#contact-form');
  const formStatus = $('#form-status');
  const EMAIL_ENTREPRISE = 'cat-mali.705353@cat-mali.com';
  const PREFILL_PREFIX = 'Bonjour C.A.T, je suis intéressé(e) par votre service';

  $$('[data-prefill]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!messageInput) return;
      const text = trigger.dataset.prefill || '';
      const currentValue = messageInput.value.trim();
      if (!currentValue || currentValue.indexOf(PREFILL_PREFIX) === 0) {
        messageInput.value = text;
      }
      const field = messageInput.closest('.field');
      if (field) field.classList.remove('has-error');
      messageInput.removeAttribute('aria-invalid');
    });
  });

    /* ------------------------------------------------------------------------
     Formulaire de contact (validation + envoi Web3Forms)
     ------------------------------------------------------------------------ */
  if (form && nameInput && contactInput && messageInput) {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE_RE = /^\+?\d{8,15}$/;
    const submitBtn = $('.btn-submit', form);

    function setFieldError(input, message) {
      const field = input.closest('.field');
      if (!field) return;
      field.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      const errorEl = $('.field-error', field);
      if (errorEl) errorEl.textContent = message;
    }

    function clearFieldError(input) {
      const field = input.closest('.field');
      if (!field) return;
      field.classList.remove('has-error');
      input.removeAttribute('aria-invalid');
      const errorEl = $('.field-error', field);
      if (errorEl) errorEl.textContent = '';
    }

    [nameInput, contactInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => {
        clearFieldError(input);
        if (formStatus) formStatus.classList.remove('is-visible');
      });
    });

    nameInput.addEventListener('input', () => {
      nameInput.value = nameInput.value.replace(/[^\p{L}\p{M}' ’-]/gu, '');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const contact = contactInput.value.trim();
      const message = messageInput.value.trim();
      let firstInvalid = null;

      if (!/^(?=.*\p{L})[\p{L}\p{M}' ’-]{2,50}$/u.test(name)) {
        setFieldError(nameInput, 'Entrez un nom de 4 à 50 lettres, pas chiffres.');
        firstInvalid = firstInvalid || nameInput;
      }
      if (!contact) {
        setFieldError(contactInput, 'Veuillez entrer votre email ou votre numéro de téléphone.');
        firstInvalid = firstInvalid || contactInput;
      } else {
        const isEmail = EMAIL_RE.test(contact);
        const digits = contact.replace(/[\s.\-()]/g, '');
        const isPhone = PHONE_RE.test(digits);
        if (!isEmail && !isPhone) {
          setFieldError(contactInput, 'Entrez une adresse email ou un numéro de téléphone valide.');
          firstInvalid = firstInvalid || contactInput;
        }
      }
      if (message.length < 10 || message.length > 1000) {
        setFieldError(messageInput, 'Votre message doit contenir entre 10 et 1000 caractères.');
        firstInvalid = firstInvalid || messageInput;
      }

      if (firstInvalid) {
        if (formStatus) formStatus.classList.remove('is-visible');
        firstInvalid.focus();
        return;
      }

      const captcha = form.querySelector('[name="h-captcha-response"]');
      if (!captcha || !captcha.value) {
        formStatus.textContent = 'Veuillez cocher la case ci-dessus avant d’envoyer.';
        formStatus.classList.add('is-visible');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours...';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });
        const result = await response.json();

        if (result.success) {
          const firstName = name.split(/\s+/)[0];
          if (formStatus) {
            formStatus.textContent = 'Merci ' + firstName + ' ! Votre message a bien été envoyé à C.A.T.';
            formStatus.classList.add('is-visible');
            formStatus.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
          }
          form.reset();
        } else {
          throw new Error(result.message || 'Erreur lors de l’envoi');
        }
      } catch (error) {
        if (formStatus) {
          formStatus.textContent = 'Une erreur est survenue. Veuillez réessayer ou appeler le 70 09 53 53.';
          formStatus.classList.add('is-visible');
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Soumettre';
        }
        if (window.hcaptcha) window.hcaptcha.reset();
      }
    });
  }



  /* ------------------------------------------------------------------------
     Navigation active (scrollspy)
     ------------------------------------------------------------------------ */
  const spiedIds = ['accueil', 'a-propos', 'produits', 'services', 'points-de-vente',
    'conseils', 'temoignages', 'galerie', 'contact'];
  const spiedSections = spiedIds.map((id) => document.getElementById(id)).filter(Boolean);
  const menuLinks = $$('.side-menu-list a');
  const headerHome = $('[data-nav-home]');

  if (spiedSections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        menuLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
        if (headerHome) headerHome.classList.toggle('is-active', id === 'accueil');
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    spiedSections.forEach((section) => spyObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Année du copyright
     ------------------------------------------------------------------------ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
