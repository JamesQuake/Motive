// MOTIVE INSURANCE - Client-side interactions
'use strict';
document.addEventListener('DOMContentLoaded', () => {
  initializeSharedFooter();
  initializeTelephoneCtas();
  initializeFloatingTelephone();
  initializeMobileHeroCallCtas();
  initializeLocalRating();
  initializeHeroVideoFallback();
  initializeQuoteFlow();
  initializePersonalHeroSlider();
  initializeMegaMenuPreviews();

  const modalElement = document.getElementById('quoteModal');
  if (modalElement && window.bootstrap) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    document.querySelectorAll('#findAgentHeroBtn, .btn-find-agent, #startNowBtn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Quote-flow openers are handled by initializeQuoteFlow() so desktop and mobile
        // use the same Select Insurance path without Bootstrap/data-API conflicts.
        if (btn.classList.contains('mobile-hero-repurposed-cta') && window.matchMedia('(max-width: 767.98px)').matches) return;
        if (btn.matches('[data-quote-choice-opener]')) return;
        if (btn.getAttribute('data-bs-toggle') === 'modal') return;
        if (btn.getAttribute('href') === '#') e.preventDefault();
        modal.show();
      });
    });
    document.querySelectorAll('.btn-broker').forEach(btn => {
      btn.addEventListener('click', e => {
        if (btn.matches('.survey-direct-option[data-survey-id]')) return;
        const href = btn.getAttribute('href') || '';
        if (href.endsWith('freight-broker.html#quoteModal') && window.location.pathname.endsWith('/freight-broker.html')) {
          e.preventDefault();
          modal.show();
        }
      });
    });
    if (window.location.hash === '#quoteModal') modal.show();
  }


  const menuItems = document.querySelectorAll('.has-mega-menu, .has-submenu');
  const navbarCollapseEl = document.getElementById('motiveNavbar');
  const navbarCollapse = navbarCollapseEl && window.bootstrap
    ? bootstrap.Collapse.getOrCreateInstance(navbarCollapseEl, { toggle: false })
    : null;
  const closeMenu = item => {
    item.classList.remove('menu-open');
    const button = item.querySelector('.nav-menu-toggle');
    if (button) button.setAttribute('aria-expanded', 'false');
  };
  const closeAllMenus = () => menuItems.forEach(closeMenu);
  const openMenu = item => {
    menuItems.forEach(other => { if (other !== item) closeMenu(other); });
    item.classList.add('menu-open');
    const button = item.querySelector('.nav-menu-toggle');
    if (button) button.setAttribute('aria-expanded', 'true');
  };
  const usesDesktopHover = () => window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)').matches;
  const usesMobileNav = () => window.matchMedia('(max-width: 991.98px)').matches;

  menuItems.forEach(item => {
    const toggle = item.querySelector('.nav-menu-toggle');
    if (!toggle) return;
    let closeTimer;
    const cancelClose = () => clearTimeout(closeTimer);
    const scheduleClose = () => {
      if (usesDesktopHover()) closeTimer = setTimeout(() => closeMenu(item), 180);
    };

    item.addEventListener('mouseenter', () => {
      if (usesDesktopHover()) {
        cancelClose();
        openMenu(item);
      }
    });
    item.addEventListener('mouseleave', scheduleClose);

    item.querySelectorAll('.mega-menu-panel, .standard-submenu').forEach(panel => {
      panel.addEventListener('mouseenter', cancelClose);
      panel.addEventListener('mouseleave', scheduleClose);
      panel.addEventListener('click', e => e.stopPropagation());
    });

    toggle.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      cancelClose();
      item.classList.contains('menu-open') ? closeMenu(item) : openMenu(item);
    });
  });

  document.querySelectorAll('.motive-main-menu a').forEach(link => {
    link.addEventListener('click', () => {
      closeAllMenus();
      if (usesMobileNav() && navbarCollapseEl && navbarCollapseEl.classList.contains('show') && navbarCollapse) {
        setTimeout(() => navbarCollapse.hide(), 80);
      }
    });
  });

  if (navbarCollapseEl) {
    navbarCollapseEl.addEventListener('hidden.bs.collapse', closeAllMenus);
  }

  document.addEventListener('click', e => {
    if (!e.target.closest('.motive-main-menu') && !e.target.closest('.navbar-toggler')) closeAllMenus();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllMenus(); });
});

let businessDataRequest;
function loadBusinessData() {
  if (!businessDataRequest) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    businessDataRequest = fetch('/data/site-footer.json', { cache: 'no-store', signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Business data unavailable');
        return response.json();
      }).finally(() => window.clearTimeout(timeout));
  }
  return businessDataRequest;
}

function initializeSharedFooter() {
  const footers = document.querySelectorAll('[data-site-footer]');
  if (!footers.length) return;
  const socialStyles = {
    Facebook: ['bg-facebook', 'fa-facebook-f'],
    X: ['bg-twitter', 'fa-twitter'],
    LinkedIn: ['bg-linkedin', 'fa-linkedin-in'],
    Instagram: ['bg-instagram', 'fa-instagram'],
    YouTube: ['bg-youtube', 'fa-youtube'],
    TikTok: ['bg-tiktok', 'fa-tiktok']
  };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  loadBusinessData()
    .then(data => {
      if (!data || !text(data.company) || !text(data.phone) ||
          typeof data.phoneHref !== 'string' || !/^tel:\+?[\d ()-]+$/.test(data.phoneHref) ||
          typeof data.logo !== 'string' || !/^\/images\/[a-zA-Z0-9_./-]+$/.test(data.logo) ||
          !Array.isArray(data.locations) || !data.locations.length ||
          !data.locations.every(location => location && text(location.street) && text(location.city)) ||
          !Array.isArray(data.states) || !data.states.length || !data.states.every(text) ||
          !Array.isArray(data.socials) ||
          !data.socials.every(social => social && Object.hasOwn(socialStyles, social.name) &&
            typeof social.url === 'string' && /^https:\/\/[^/\s]+(?:\/[^\s]*)?$/.test(social.url))) {
        throw new Error('Invalid footer data');
      }
      footers.forEach(footer => {
        // Only this fixed layout is HTML. All fetched text is inserted with textContent.
        const container = document.createElement('div');
        container.className = 'container pt-5 pb-4';
        container.innerHTML = `
<div class="row g-5 align-items-start">
  <div class="col-md-5" data-footer-location-column>
    <h5 class="footer-title mt-3">Locations</h5>
    <address class="small" data-footer-addresses></address>
  </div>
  <div class="col-md-3">
    <h5 class="footer-title mt-3">States We Serve</h5>
    <ul class="list-unstyled small state-list" data-footer-states></ul>
  </div>
  <div class="col-md-4">
    <h5 class="footer-title mt-3">Connect With Us</h5>
    <div class="d-flex flex-wrap gap-3 mt-2 footer-socials" data-footer-socials></div>
  </div>
</div>
<hr class="mt-5 opacity-25"/>
<div class="row mt-4"><div class="col text-center small"><p data-footer-copyright></p></div></div>`;
        const icon = classes => {
          const element = document.createElement('i');
          element.className = classes;
          element.setAttribute('aria-hidden', 'true');
          return element;
        };
        const phoneLink = () => {
          const link = document.createElement('a');
          link.href = data.phoneHref;
          link.className = 'text-white text-decoration-none telephone-footer';
          link.innerHTML = telephoneIcon + '<span></span>';
          link.lastElementChild.textContent = formatBusinessPhone(data.phone);
          return link;
        };
        const logo = document.createElement('img');
        logo.src = data.logo;
        logo.alt = 'Motive Insurance';
        logo.className = 'footer-logo mb-2';
        logo.style.maxHeight = '50px';
        container.querySelector('[data-footer-location-column]').prepend(logo);
        const address = container.querySelector('[data-footer-addresses]');
        data.locations.forEach(location => {
          const row = document.createElement('div');
          row.className = 'footer-location-row';
          const details = document.createElement('span');
          const street = document.createElement('span');
          street.textContent = location.street;
          const city = document.createElement('span');
          city.textContent = location.city;
          details.append(street, document.createElement('br'), city);
          row.append(icon('fa-solid fa-location-dot text-orange'), details);
          address.append(row);
        });
        address.append(phoneLink());
        const states = container.querySelector('[data-footer-states]');
        data.states.forEach(state => {
          const item = document.createElement('li');
          item.append(icon('fa-solid fa-check-circle text-orange me-2'), document.createTextNode(' ' + state));
          states.append(item);
        });
        const socials = container.querySelector('[data-footer-socials]');
        data.socials.forEach(social => {
          const [background, glyph] = socialStyles[social.name];
          const link = document.createElement('a');
          link.className = 'social-icon ' + background;
          link.href = social.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.setAttribute('aria-label', social.name);
          link.append(icon('fa-brands ' + glyph));
          socials.append(link);
        });
        const privacy = document.createElement('a');
        privacy.href = '/privacy.html';
        privacy.className = 'text-white text-decoration-none';
        privacy.textContent = 'PRIVACY POLICY';
        container.querySelector('[data-footer-copyright]').append(
          document.createTextNode(`© ${new Date().getFullYear()} ${data.company} | `),
          privacy);
        footer.replaceChildren(container);
        footer.dataset.footerState = 'loaded';
      });
    })
    .catch(() => {
      // Keep the contact/privacy fallback; never substitute stale address details.
      footers.forEach(footer => { footer.dataset.footerState = 'unavailable'; });
    });
}

function initializeHeroVideoFallback() {
  document.querySelectorAll('.hero-section [data-vimeo-fallback]').forEach(wrapper => {
    const frame = wrapper.querySelector('iframe[src^="https://player.vimeo.com/"]');
    const fallback = wrapper.querySelector('.video-fallback');
    if (!frame || !fallback || wrapper.dataset.videoInitialized) return;
    wrapper.dataset.videoInitialized = 'true';

    const playerOrigin = 'https://player.vimeo.com';
    let state = 'LOADING';
    let subscribed = false;
    let previousSeconds = null;

    const setState = next => {
      if (state === next) return;
      state = next;
      wrapper.dataset.videoState = next;
      fallback.hidden = next !== 'FALLBACK';
      frame.setAttribute('aria-hidden', String(next === 'FALLBACK'));
    };
    const interrupt = () => {
      previousSeconds = null;
      setState('FALLBACK');
    };
    const playbackActive = () => {
      // Keep the last video frame visible through buffering and native loop boundaries.
      setState('PLAYING');
    };
    const send = (method, value) => {
      const message = { method };
      if (value !== undefined) message.value = value;
      frame.contentWindow?.postMessage(JSON.stringify(message), playerOrigin);
    };
    const subscribe = () => {
      if (subscribed) return;
      subscribed = true;
      // Observe the existing embed without controlling its playback or native loop.
      ['playing', 'timeupdate', 'error'].forEach(event => {
        send('addEventListener', event);
      });
    };

    window.addEventListener('message', event => {
      if (event.origin !== playerOrigin || event.source !== frame.contentWindow) return;
      let message = event.data;
      if (typeof message === 'string') {
        try { message = JSON.parse(message); } catch { return; }
      }
      if (!message || typeof message !== 'object') return;
      if (message.event === 'ready' || message.method === 'ping') {
        subscribe();
      } else if (message.event === 'playing') {
        playbackActive();
      } else if (message.event === 'timeupdate') {
        // Also detect playback that started before our event subscription.
        const seconds = message.data?.seconds;
        if (!Number.isFinite(seconds) || seconds < 0) return;
        if (previousSeconds !== null && seconds !== previousSeconds) playbackActive();
        previousSeconds = seconds;
      } else if (message.event === 'error') {
        interrupt();
      }
    });

    frame.addEventListener('load', () => send('ping'));
    frame.addEventListener('error', interrupt);
    send('ping');
  });
}
function initializeLocalRating() {
  document.querySelectorAll('[data-rating-source]').forEach(ratingEl => {
    const source = ratingEl.getAttribute('data-rating-source');
    const status = ratingEl.querySelector('[data-rating-status]');
    const content = ratingEl.querySelector('.rating-content');
    const showStarsOnly = () => {
      if (status) {
        status.hidden = true;
        status.textContent = '';
      }
      if (content) content.hidden = false;
      ratingEl.querySelectorAll('[data-rating-value], [data-rating-count], [data-rating-label]').forEach(el => {
        el.textContent = '';
        el.hidden = true;
      });
      ratingEl.querySelectorAll('.stars i').forEach(star => star.style.setProperty('--star-fill', '100%'));
      ratingEl.setAttribute('aria-busy', 'false');
    };
    // Keep the same quiet, stars-only presentation during loading and on failure.
    showStarsOnly();
    if (!source || !window.fetch) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    fetch(source, { cache: 'no-store', signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Rating data unavailable');
        return response.json();
      })
      .then(data => {
        if (!data || typeof data !== 'object') throw new Error('Invalid rating data');
        if (data.verified !== true) throw new Error('Rating data is unverified');
        // Accept the existing numeric-string rating as well as scraper numbers.
        const rating = typeof data.rating === 'number' ? data.rating :
          (typeof data.rating === 'string' && /^\d(?:\.\d+)?$/.test(data.rating) ? Number(data.rating) : NaN);
        const reviewCount = data.reviewCount;
        if (!Number.isFinite(rating) || rating < 1 || rating > 5 ||
            !Number.isSafeInteger(reviewCount) || reviewCount <= 0) throw new Error('Invalid rating data');

        const label = 'Google reviews';
        const displayedRating = rating.toFixed(1);
        const displayedCount = reviewCount.toLocaleString('en-US');

        const ratingValue = ratingEl.querySelector('[data-rating-value]');
        const ratingCount = ratingEl.querySelector('[data-rating-count]');
        const ratingLabel = ratingEl.querySelector('[data-rating-label]');
        if (ratingValue) ratingValue.textContent = displayedRating;
        if (ratingCount) ratingCount.textContent = `from ${displayedCount}`;
        if (ratingLabel) ratingLabel.textContent = label;
        [ratingValue, ratingCount, ratingLabel].forEach(el => { if (el) el.hidden = false; });
        ratingEl.querySelectorAll('.stars i').forEach((star, index) => {
          const fill = Math.max(0, Math.min(1, rating - index)) * 100;
          star.style.setProperty('--star-fill', `${fill}%`);
        });
        if (status) status.hidden = true;
        if (content) content.hidden = false;
        ratingEl.setAttribute('aria-busy', 'false');
      })
      .catch(showStarsOnly)
      .finally(() => window.clearTimeout(timeout));
  });
}

function initializeQuoteFlow() {
  normalizeQuoteModal();
  const defaultInsuranceOptions = [
    { surveyId: 'DDrT5ZLhDEoqP4Jmg9X9', title: 'Personal Insurance' },
    { surveyId: 'STYcNr0ZkXucPSUdoTHE', title: 'Commercial Auto' },
    { surveyId: 'RW0jwFCB03NszVELqqSa', title: 'Commercial Insurance' },
    { surveyId: 'qjuynuDi5uLhptxzWksw', title: 'Trucking Insurance' },
    { surveyId: '07vbqHxpBy7M4r4rxWcC', title: 'Freight Broker' },
    { surveyId: 'emSzkTAQ7h7mH2VSg3zq', title: 'Specialty Transportation' }
  ];

  const quoteModalEl = document.getElementById('quoteModal');
  const quoteModalTitle = document.getElementById('quoteModalTitle');
  const quoteModalContext = document.getElementById('quoteModalContext');
  const choicePanel = document.getElementById('quoteChoicePanel');
  const quoteOptionsPanel = document.getElementById('quoteInsuranceOptions');
  const surveyPanel = document.getElementById('quoteSurveyPanel');
  const surveyFrame = document.getElementById('quoteSurveyFrame');
  const surveyLabel = document.getElementById('quoteSurveyLabel');
  const backBtn = document.getElementById('quoteBackBtn');
  const heroDropdown = document.getElementById('insuranceDropdown');
  const dropdownToggle = heroDropdown ? heroDropdown.querySelector('.dropdown-toggle-btn') : null;
  const mobileModalEl = document.getElementById('mobileInsuranceModal');
  const mobileOptionsPanel = document.getElementById('mobileInsuranceOptions');

  if (!quoteModalEl || !choicePanel || !surveyPanel || !surveyFrame || !window.bootstrap) return;

  const quoteModal = bootstrap.Modal.getOrCreateInstance(quoteModalEl);
  const mobileModal = mobileModalEl ? bootstrap.Modal.getOrCreateInstance(mobileModalEl) : null;
  const usesMobileInsuranceMenu = () => window.matchMedia('(max-width: 991.98px)').matches;
  const heroInsuranceLinks = heroDropdown
    ? Array.from(heroDropdown.querySelectorAll('.dropdown-menu-custom a[data-survey-id]'))
    : defaultInsuranceOptions.map(option => ({
      dataset: { surveyId: option.surveyId, surveyTitle: option.title },
      textContent: option.title
    }));

  const getOptionData = option => ({
    surveyId: option.dataset.surveyId || '',
    title: (
      heroDropdown && heroDropdown.contains(option)
        ? option.textContent || option.dataset.surveyTitle || 'Insurance'
        : option.dataset.surveyTitle || option.textContent || 'Insurance'
    ).trim()
  });

  function addOptionIcon(option) {
    if (option.querySelector('i')) return;
    const icon = document.createElement('i');
    icon.className = 'fa-solid fa-shield-halved';
    icon.setAttribute('aria-hidden', 'true');
    option.prepend(icon);
  }

  function buildOptionButton(sourceOption, extraClass) {
    const optionData = getOptionData(sourceOption);
    const button = document.createElement('button');
    button.className = `insurance-select-option ${extraClass || ''}`.trim();
    button.type = 'button';
    button.dataset.surveyId = optionData.surveyId;
    button.dataset.surveyTitle = optionData.title;
    button.dataset.quoteGenerated = 'true';

    const icon = document.createElement('i');
    icon.className = 'fa-solid fa-shield-halved';
    icon.setAttribute('aria-hidden', 'true');

    const labelWrap = document.createElement('span');
    const label = document.createElement('strong');
    label.textContent = optionData.title;
    labelWrap.append(label);

    button.append(icon, labelWrap);
    button.addEventListener('click', e => {
      e.preventDefault();
      openSurveyFromOption(button);
    });
    return button;
  }

  if (heroDropdown) heroInsuranceLinks.forEach(addOptionIcon);

  if (quoteOptionsPanel && heroInsuranceLinks.length) {
    quoteOptionsPanel.replaceChildren(...heroInsuranceLinks.map(link => buildOptionButton(link, 'survey-modal-option')));
  }

  if (mobileOptionsPanel && heroInsuranceLinks.length) {
    mobileOptionsPanel.replaceChildren(...heroInsuranceLinks.map(link => buildOptionButton(link, 'mobile-insurance-option')));
  }

  quoteModalEl.querySelectorAll('[data-bs-dismiss="modal"]').forEach(closeControl => {
    closeControl.addEventListener('click', () => quoteModal.hide());
  });

  function showChoices() {
    if (quoteModalTitle) quoteModalTitle.textContent = 'Select Insurance';
    if (quoteModalContext) quoteModalContext.textContent = 'Choose the coverage path that fits what you need today.';
    choicePanel.hidden = false;
    surveyPanel.hidden = true;
    quoteModalEl.dataset.openingSurvey = '';
    quoteModalEl.dataset.activeSurveyId = '';
  }

  function showSurvey(surveyId, surveyTitle) {
    if (!surveyId) return;
    const cleanTitle = surveyTitle || 'Insurance';
    if (quoteModalTitle) quoteModalTitle.textContent = cleanTitle + ' Quote Form';
    if (quoteModalContext) quoteModalContext.textContent = 'You selected ' + cleanTitle + '. Complete the form below to continue.';
    if (surveyLabel) surveyLabel.textContent = cleanTitle + ' Quote Form';
    choicePanel.hidden = true;
    surveyPanel.hidden = false;
    quoteModalEl.dataset.activeSurveyId = surveyId;

    const nextSrc = 'https://apiautomate.nowcerts.com/widget/survey/' + encodeURIComponent(surveyId);
    if (surveyFrame.dataset.currentSurveyId !== surveyId) {
      surveyFrame.dataset.currentSurveyId = surveyId;
      surveyFrame.src = nextSrc;
    }
  }

  function openSurveyFromOption(option) {
    const optionData = getOptionData(option);
    const openQuoteSurvey = () => {
      quoteModalEl.dataset.openingSurvey = 'true';
      showSurvey(optionData.surveyId, optionData.title);
      quoteModal.show();
    };

    if (mobileModalEl && mobileModalEl.classList.contains('show') && mobileModal) {
      mobileModalEl.addEventListener('hidden.bs.modal', openQuoteSurvey, { once: true });
      mobileModal.hide();
      return;
    }

    openQuoteSurvey();
  }

  if (heroDropdown && dropdownToggle) {
    dropdownToggle.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();

      if (usesMobileInsuranceMenu() && mobileModal) {
        heroDropdown.classList.remove('show');
        dropdownToggle.setAttribute('aria-expanded', 'false');
        mobileModal.show();
        return;
      }

      const isOpen = heroDropdown.classList.toggle('show');
      dropdownToggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', e => {
      if (!heroDropdown.contains(e.target)) {
        heroDropdown.classList.remove('show');
        dropdownToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  quoteModalEl.addEventListener('show.bs.modal', () => {
    if (quoteModalEl.dataset.openingSurvey !== 'true') showChoices();
  });

  quoteModalEl.addEventListener('hidden.bs.modal', showChoices);

  if (backBtn) backBtn.addEventListener('click', showChoices);

  document.querySelectorAll('[data-quote-choice-opener]').forEach(opener => {
    opener.addEventListener('click', e => {
      if (opener.classList.contains('mobile-hero-repurposed-cta') && window.matchMedia('(max-width: 767.98px)').matches) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      quoteModalEl.dataset.openingSurvey = '';
      showChoices();
      quoteModal.show();
    });
  });

  document.querySelectorAll('.survey-modal-option').forEach(option => {
    if (option.dataset.quoteGenerated === 'true') return;
    option.addEventListener('click', e => {
      e.preventDefault();
      openSurveyFromOption(option);
    });
  });

  document.querySelectorAll('.survey-direct-option').forEach(option => {
    option.addEventListener('click', e => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (heroDropdown && heroDropdown.contains(option)) {
        heroDropdown.classList.remove('show');
        if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'false');
      }
      openSurveyFromOption(option);
    });
  });
}

function normalizeQuoteModal() {
  const quoteModalEl = document.getElementById('quoteModal');
  if (!quoteModalEl || quoteModalEl.querySelector('#quoteChoicePanel')) return;

  const dialog = quoteModalEl.querySelector('.modal-dialog');
  const content = quoteModalEl.querySelector('.modal-content');
  const header = quoteModalEl.querySelector('.modal-header');
  const body = quoteModalEl.querySelector('.modal-body');
  if (!dialog || !content || !header || !body) return;

  dialog.classList.add('quote-flow-dialog');
  content.classList.add('quote-flow-modal');
  header.className = 'modal-header border-0 text-white quote-modal-header';
  header.innerHTML = `
<div class="quote-modal-heading">
<span class="quote-modal-icon"><i class="fa-solid fa-shield-halved"></i></span>
<div>
<h5 class="modal-title" id="quoteModalTitle">Select Insurance</h5>
<p id="quoteModalContext">Choose the coverage path that fits what you need today.</p>
</div>
</div>
<button aria-label="Close" class="btn-close btn-close-white" data-bs-dismiss="modal" type="button"></button>`;

  body.id = 'quoteModalBody';
  body.className = 'modal-body p-0';
  body.innerHTML = `
<div class="quote-choice-grid" id="quoteChoicePanel">
<div class="insurance-select-feature">
<span class="mega-eyebrow">Motive Insurance</span>
<h3>Select Insurance</h3>
<p>Choose the coverage path that fits what you need today.</p>
</div>
<div class="insurance-select-options" id="quoteInsuranceOptions"></div>
</div>
<div class="quote-survey-panel" id="quoteSurveyPanel" hidden>
<div class="quote-survey-toolbar">
<button class="btn btn-sm btn-outline-primary quote-back-btn" id="quoteBackBtn" type="button"><i class="fa-solid fa-arrow-left me-1"></i> Select Insurance</button>
<span id="quoteSurveyLabel">Quote Form</span>
</div>
<div class="quote-survey-frame-wrap">
<iframe class="quote-survey-frame" id="quoteSurveyFrame" src="about:blank" data-current-survey-id="" title="Insurance quote form"></iframe>
</div>
</div>`;
}

function initializePersonalHeroSlider() {
  document.querySelectorAll('.personal-hero-slider').forEach(slider => {
    const slides = Array.from(slider.querySelectorAll('.personal-hero-slide'));
    const dots = Array.from(slider.querySelectorAll('.personal-hero-dots button'));
    if (!slides.length || slides.length !== dots.length) return;
    let activeIndex = slides.findIndex(slide => slide.classList.contains('is-active'));
    if (activeIndex < 0) activeIndex = 0;

    const showSlide = index => {
      activeIndex = index;
      slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === index));
      dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
    };

    let slideTimer = setInterval(() => {
      showSlide((activeIndex + 1) % slides.length);
    }, 2500);

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showSlide(index);
        clearInterval(slideTimer);
        slideTimer = setInterval(() => {
          showSlide((activeIndex + 1) % slides.length);
        }, 2500);
      });
    });
  });
}


function initializeMegaMenuPreviews() {
  const previewMap = {
    'auto.html': 'images/automobile_hero.jpg',
    'bundled-insurance.html': 'images/personal_bundle.jpg',
    'motorcycle.html': 'images/motorcycle.png',
    'homeowners.html': 'images/personal_home2.jpg',
    'rental.html': 'images/rental.png',
    'condo.html': 'images/condo.png',
    'ilivs.html': 'images/sr22.png',
    'commercial-truck.html': 'images/hero-commercial-2.png',
    'commercial-van.html': 'images/commercial_van3.jpg',
    'specialtytransportation.html': 'images/commercial_specialty.jpg',
    'surety-bonds.html': 'images/suretybond2.png',
    'general-liability.html': 'images/generalliability.jpg',
    'workers-compensation.html': 'images/commercial_workerscomp.jpg'
  };
  const previewPositionMap = {
    'condo.html': 'calc(75% - 45px) center'
  };

  document.querySelectorAll('.has-mega-menu .mega-menu-panel').forEach(panel => {
    const feature = panel.querySelector('.mega-menu-feature');
    if (!feature) return;
    const defaultImage = previewMap['auto.html'];
    feature.style.setProperty('--mega-preview-img', `url('${defaultImage}')`);
    feature.style.setProperty('--mega-preview-position', '75% center');

    panel.querySelectorAll('.mega-link-card[href]').forEach(link => {
      const href = (link.getAttribute('href') || '').split('#')[0].split('?')[0];
      const previewImage = previewMap[href];
      if (!previewImage) return;

      const setPreview = () => {
        feature.style.setProperty('--mega-preview-img', `url('${previewImage}')`);
        feature.style.setProperty('--mega-preview-position', previewPositionMap[href] || '75% center');
      };

      link.addEventListener('mouseenter', setPreview);
      link.addEventListener('focus', setPreview);
    });
  });
}

// Telephone presentation is independent of quote flows and delegated analytics.
const telephoneIcon = "<svg class=\"telephone-icon\" xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.89a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92z\"/></svg>";
function createTelephoneLink(className, label) {
  const link = document.createElement('a');
  link.href = 'tel:+18889430888';
  link.className = className;
  link.setAttribute('aria-label', 'Call Motive Insurance at (888) 943-0888');
  link.innerHTML = telephoneIcon;
  const text = document.createElement('span');
  text.textContent = label;
  link.append(text);
  return link;
}

function initializeTelephoneCtas() {
  // Target only agency numbers; carrier telephone links remain untouched.
  const ownNumbers = new Set(["8889430888"]);
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    if (!ownNumbers.has(link.getAttribute('href').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''))) return;
    link.href = 'tel:+18889430888';
    link.setAttribute('aria-label', 'Call Motive Insurance at (888) 943-0888');
    if (link.closest('footer, #site-footer')) {
      if (link.previousElementSibling?.matches('.fa-phone')) link.previousElementSibling.remove();
      link.classList.add('telephone-footer');
      link.innerHTML = telephoneIcon + '<span>(888) 943-0888</span>';
    } else if (link.closest('.utility-bar')) {
      // The new header button replaces the previous utility-bar phone sentence.
      const wrapper = link.closest('span');
      (wrapper || link).remove();
    } else if (link.matches('.btn, .quote-call, .mc-phone-link, .hh-link')) {
      link.classList.add('btn', 'btn-orange', 'telephone-cta');
      link.innerHTML = telephoneIcon + '<span>(888) 943-0888</span>';
    } else {
      link.innerHTML = link.innerHTML.replace(/(?:\(888\) |888[- ])(?:418[- ]1200|943[- ]0888)/g, '(888) 943-0888');
    }
  });
  const menu = document.querySelector('.motive-main-menu');
  if (menu && !menu.querySelector('.telephone-nav-item')) {
    const item = document.createElement('li');
    item.className = 'nav-item telephone-nav-item';
    const link = createTelephoneLink('btn btn-orange telephone-cta', '');
    link.lastElementChild.remove();
    link.insertAdjacentHTML('beforeend', '<span class="telephone-desktop-label">(888) 943-0888</span><span class="telephone-mobile-label">CALL NOW</span>');
    item.append(link);
    menu.append(item);
  }
}

function initializeMobileHeroCallCtas() {
  if (document.body.classList.contains('box-truck-guide-body')) return;

  const heroSelector = [
    'section[class*="hero"]:not(.personal-hero-slider)',
    'header[class*="hero"]',
    '.personal-hero-slider > .personal-hero-slide',
    '.hero-section',
    '.modern-hero',
    '.mc-hero',
    '.loads-hero-grid'
  ].join(', ');

  document.querySelectorAll(heroSelector).forEach(hero => {
    if (hero.querySelector('.mobile-hero-cta-group')) return;

    const quoteCta = hero.querySelector('[data-quote-choice-opener]') ||
      Array.from(hero.querySelectorAll('a, button')).find(button => {
        const label = button.textContent.trim();
        return /\bquote\b/i.test(label);
      });
    const actions = Array.from(hero.querySelectorAll(
      'a.btn, button.btn, a[class*="cta"], button[class*="cta"], a[data-quote-choice-opener], button[data-quote-choice-opener]'
    )).filter(action => !action.classList.contains('telephone-under-reviews'));
    if (quoteCta && !actions.includes(quoteCta)) actions.push(quoteCta);

    const nativeCall = Array.from(hero.querySelectorAll('a[href^="tel:"]')).find(link => {
      const digits = (link.getAttribute('href') || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
      return digits === '8889430888';
    });
    const deferredCall = hero.querySelector('a.telephone-under-reviews');
    let callAction = nativeCall || deferredCall;
    if (nativeCall && !actions.includes(nativeCall)) actions.push(nativeCall);

    const blueCall = Boolean(hero.closest('.modern-hero-orange, .category-hero-commercial, .hero-orange'));
    let repurposedAction = null;
    let pairAction = null;

    if (deferredCall && !nativeCall && actions.length > 0) {
      deferredCall.remove();
      callAction = null;
    }

    if (!callAction && actions.length === 1) {
      repurposedAction = actions[0];
      callAction = repurposedAction;
    } else if (!callAction && actions.length > 1) {
      repurposedAction = quoteCta
        ? actions.find(action => action !== quoteCta) || quoteCta
        : actions[actions.length - 1];
      callAction = repurposedAction;
      pairAction = quoteCta && quoteCta !== callAction
        ? quoteCta
        : actions.find(action => action !== callAction) || null;
    } else if (callAction && actions.length >= 2) {
      pairAction = quoteCta && quoteCta !== callAction
        ? quoteCta
        : actions.find(action => action !== callAction) || null;
    }

    if (!callAction) {
      callAction = createTelephoneLink(
        'mobile-hero-call-cta mobile-only-hero-call btn-orange',
        pairAction ? 'Click to Call' : '(888) 943-0888'
      );
      if (blueCall) callAction.classList.add('mobile-hero-call-blue');
    }

    const group = document.createElement('div');
    group.className = 'mobile-hero-cta-group';

    if (pairAction) {
      group.classList.add('is-paired');
      pairAction.classList.add('mobile-hero-pair-action');
      pairAction.parentNode.insertBefore(group, pairAction);
      group.append(pairAction);
    } else if (callAction.parentNode) {
      callAction.parentNode.insertBefore(group, callAction);
    }

    prepareMobileHeroCallAction(
      callAction,
      pairAction ? 'Click to Call' : '(888) 943-0888',
      blueCall,
      Boolean(repurposedAction)
    );

    group.append(callAction);

    actions.forEach(action => {
      if (action !== callAction && action !== pairAction) {
        action.classList.add('mobile-hero-nonquote-action');
      }
    });

    if (!pairAction && !group.parentNode) {
      const heroContent = hero.querySelector(
        '.hero-copy-panel, .category-hero-content, .mc-hero-grid > div:first-child, .loads-hero-copy, .detail-hero-content, .hero-content'
      );
      const heading = hero.querySelector('h1');
      const target = heroContent || (heading && heading.parentElement) || hero;
      target.append(group);
    }
  });
}

function prepareMobileHeroCallAction(action, label, blueCall, repurposed) {
  const original = {
    className: action.className,
    href: action.getAttribute('href'),
    html: action.innerHTML,
    ariaLabel: action.getAttribute('aria-label')
  };
  const mobile = window.matchMedia('(max-width: 767.98px)');
  const update = () => {
    if (mobile.matches) {
      action.classList.add('mobile-hero-call-cta', 'btn-orange');
      action.classList.toggle('mobile-hero-call-blue', blueCall);
      if (repurposed) action.classList.add('mobile-hero-repurposed-cta');
      action.innerHTML = `${telephoneIcon}<span>${label}</span>`;
      if (action.tagName === 'A') action.setAttribute('href', 'tel:+18889430888');
      action.setAttribute('aria-label', 'Call Motive Insurance at (888) 943-0888');
    } else {
      action.className = original.className;
      if (original.href === null) action.removeAttribute('href');
      else action.setAttribute('href', original.href);
      action.innerHTML = original.html;
      if (original.ariaLabel === null) action.removeAttribute('aria-label');
      else action.setAttribute('aria-label', original.ariaLabel);
    }
  };

  action.addEventListener('click', event => {
    if (action.tagName === 'BUTTON' && mobile.matches && action.classList.contains('mobile-hero-call-cta')) {
      event.preventDefault();
      window.location.href = 'tel:+18889430888';
    }
  });
  update();
  mobile.addEventListener('change', update);
}

function formatBusinessPhone(phone) {
  const digits = String(phone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return digits.length === 10 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : String(phone);
}

function initializeFloatingTelephone() {
  const mobile = window.matchMedia('(max-width: 991.98px)');
  const hero = document.querySelector('.hero-section, .modern-hero, .category-hero, .quote-hero, .mc-hero, .hh-hero, .specialty-hero, .personal-hero-slider');
  const rating = document.querySelector('.hero-section .rating');
  const makeButton = () => {
    const button = document.createElement('a');
    button.className = 'btn btn-orange telephone-cta telephone-under-reviews';
    button.innerHTML = telephoneIcon + '<span>CALL NOW</span>';
    button.tabIndex = -1;
    button.setAttribute('aria-disabled', 'true');
    return button;
  };
  const original = rating ? makeButton() : document.querySelector('.hero-section a.telephone-cta, .modern-hero a.telephone-cta, .category-hero a.telephone-cta, .quote-hero a.telephone-cta, .mc-hero a.telephone-cta, .hh-hero a.telephone-cta, .specialty-hero a.telephone-cta');
  if (rating) rating.after(original);
  const floating = makeButton();
  floating.classList.add('telephone-mobile-floating');
  floating.setAttribute('aria-hidden', 'true');
  const dock = document.createElement('div');
  dock.className = 'telephone-dock';
  dock.append(floating);
  document.body.append(dock);
  document.body.classList.add('has-mobile-telephone');
  let ready = false;
  let heroVisible = Boolean(hero);
  let heroPassed = !hero;
  let menuOpen = false;
  const modals = new Set();
  const viewport = window.visualViewport;
  const editable = () => document.activeElement?.matches('input:not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]');
  const update = () => {
    const keyboard = editable() || (viewport && window.innerHeight - viewport.height > 150);
    const blocked = menuOpen || modals.size > 0 || document.querySelector('.modal.show, dialog[open], .navbar-collapse.show, .navbar-collapse.collapsing') || keyboard;
    const show = mobile.matches && ready && !blocked && !heroVisible && heroPassed;
    dock.classList.toggle('is-visible', Boolean(show));
    floating.classList.toggle('is-visible', Boolean(show));
    floating.tabIndex = show ? 0 : -1;
    floating.setAttribute('aria-hidden', String(!show));
    // Suppress immediately for overlays; normal handoffs retain the fade.
    floating.classList.toggle('is-handoff', Boolean(blocked));
    dock.classList.toggle('is-handoff', Boolean(blocked));
  };
  const measure = () => {
    const quote = document.getElementById('findAgentHeroBtn');
    if (quote && mobile.matches) {
      document.documentElement.style.setProperty('--mobile-call-width', `${quote.getBoundingClientRect().width}px`);
    }
    if (original && mobile.matches) {
      const rect = original.getBoundingClientRect();
      if (rect.width) floating.style.width = `${rect.width}px`;
      if (rect.height) floating.style.height = `${rect.height}px`;
    }
    const height = floating.getBoundingClientRect().height || 48;
    document.documentElement.style.setProperty('--telephone-reserve', `${Math.ceil(height) + 24}px`);
    update();
  };
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry = entries[0];
      heroVisible = entry.isIntersecting;
      heroPassed = entry.boundingClientRect.bottom <= (entry.rootBounds?.top || 0);
      update();
    }, { threshold: 0 }).observe(hero);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    if (original) observer.observe(original);
    const quote = document.getElementById('findAgentHeroBtn');
    if (quote) observer.observe(quote);
  }
  const menu = document.getElementById('motiveNavbar');
  menu?.addEventListener('show.bs.collapse', () => { menuOpen = true; update(); });
  menu?.addEventListener('hidden.bs.collapse', () => { menuOpen = false; update(); });
  document.addEventListener('show.bs.modal', event => { modals.add(event.target); update(); });
  document.addEventListener('hidden.bs.modal', event => { modals.delete(event.target); update(); });
  document.addEventListener('focusin', update);
  document.addEventListener('focusout', () => requestAnimationFrame(update));
  const overlays = new MutationObserver(update);
  document.querySelectorAll('.modal, dialog, .navbar-collapse').forEach(element => {
    overlays.observe(element, { attributes: true, attributeFilter: ['class', 'open'] });
  });
  viewport?.addEventListener('resize', update);
  viewport?.addEventListener('scroll', update);
  window.addEventListener('resize', measure);
  mobile.addEventListener('change', measure);
  loadBusinessData().then(data => {
    if (typeof data.phoneHref !== 'string' || !/^tel:\+?[\d ()-]+$/.test(data.phoneHref) || !data.phone) return;
    const digits = data.phoneHref.replace(/\D/g, '');
    const phoneHref = `tel:+${digits.length === 10 ? '1' : ''}${digits}`;
    [original, floating].filter(Boolean).forEach(button => {
      button.href = phoneHref;
      button.setAttribute('aria-label', `Call Motive Insurance at ${formatBusinessPhone(data.phone)}`);
      button.removeAttribute('aria-disabled');
    });
    floating.lastElementChild.textContent = formatBusinessPhone(data.phone);
    if (original) original.tabIndex = 0;
    ready = true;
    measure();
  }).catch(() => { /* Keep existing native links usable if business data is unavailable. */ });
  measure();
}

// Keep commercial heroes within the first screen, including both header rows.
(() => {
  if (!document.querySelector('.commercial-page, .personal-page, .personal-product-page, .solutions-page, .about-mobile-page, .article-mobile-page')) return;
  const headers = [...document.querySelectorAll('body > .top-tabs-bar, body > .glass-nav')];
  const measureHeader = () => {
    const height = headers.reduce((total, header) => total + header.getBoundingClientRect().height, 0);
    document.documentElement.style.setProperty('--commercial-header-height', `${height}px`);
  };
  measureHeader();
  window.addEventListener('resize', measureHeader, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measureHeader);
    headers.forEach(header => observer.observe(header));
  }
})();

// Center the subject, rather than the blank left side of personal hero photos.
(() => {
  const mobile = window.matchMedia('(max-width: 767.98px)');
  const frames = [...document.querySelectorAll('.personal-product-page > .modern-hero, .solutions-page > .modern-hero, .about-mobile-page > .modern-hero, .article-mobile-page > .modern-hero, .personal-page .personal-hero-slide')];
  const subjects = {
    'commercial_bobtail.jpg': [.67, .53],
    'fileclaim_hero.jpg': [.76, .5],
    'blog_hero_amazon.jpg': [.71, .55],
    'about-us.png': [.79, .5],
    'hero-careers.png': [.72, .4],
    'person.jpg': [.41, .4],
    'assurance4.png': [.72, .4],
    'illinois_hero.jpg': [.5, .48],
    'changes_policy.png': [.78, .5],
    'webp1.webp': [.54, .65],
    'CAR.png': [.75, .55],
    'motorcycle.png': [.75, .5],
    'personal_home2.jpg': [.73, .47],
    'personal_bundle.jpg': [.73, .5],
    'sr22.png': [.78, .48],
    'condo.png': [.8, .48],
    'rental.png': [.76, .55],
    'automobile_hero.jpg': [.82, .53],
    'renters_insurance2.png': [.5, .5]
  };
  frames.forEach(frame => {
    const layer = frame.querySelector('.hero-bg-image, .category-hero-image');
    const paragraph = frame.querySelector('.hero-copy-panel p, .category-hero-content p');
    if (!layer || !paragraph) return;
    const source = getComputedStyle(layer).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!source) return;
    const photo = new Image();
    const update = () => {
      if (!mobile.matches || !photo.naturalWidth) return;
      const bounds = frame.getBoundingClientRect();
      const paragraphHeight = Math.min(bounds.height, Math.max(1, paragraph.getBoundingClientRect().bottom - bounds.top));
      const isPersonalSlide = frame.matches('.personal-page .personal-hero-slide');
      const isArticleHero = frame.matches('.article-mobile-page > .modern-hero');
      // Tall phones must not zoom a landscape photo to fill their extra height.
      // Leave shorter screens at their existing paragraph-based image height.
      const height = isArticleHero ? Math.min(paragraphHeight, bounds.width * 1.25)
        : isPersonalSlide ? Math.min(paragraphHeight, bounds.width * 1.25) : paragraphHeight;
      if (isArticleHero) {
        frame.style.setProperty('--article-photo-gradient', `linear-gradient(180deg, transparent 0px, transparent ${height * .82}px, var(--motive-blue) ${height}px, var(--motive-blue) 100%)`);
      }
      if (isPersonalSlide && height < paragraphHeight) {
        frame.style.setProperty('--personal-slider-gradient', `linear-gradient(180deg, transparent 0px, transparent ${height * .82}px, var(--motive-blue) ${height}px, var(--motive-blue) 100%)`);
      } else {
        frame.style.removeProperty('--personal-slider-gradient');
      }
      const scale = Math.max(bounds.width / photo.naturalWidth, height / photo.naturalHeight);
      const width = photo.naturalWidth * scale;
      const renderedHeight = photo.naturalHeight * scale;
      const key = source.split('/').pop();
      const [x, y] = isPersonalSlide && key === 'personal_home2.jpg'
        ? [.85, .47]
        : subjects[key] || [.75, .5];
      const left = Math.max(bounds.width - width, Math.min(0, bounds.width / 2 - width * x))
        + (!isPersonalSlide && key === 'condo.png' ? 80 : 0);
      const top = Math.max(height - renderedHeight, Math.min(0, height / 2 - renderedHeight * y));
      frame.style.setProperty('--personal-photo-height', `${height}px`);
      frame.style.setProperty('--personal-photo-position', `${left}px ${top}px`);
    };
    photo.onload = update;
    photo.src = source;
    window.addEventListener('resize', update, { passive: true });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(update);
      observer.observe(frame);
      observer.observe(paragraph);
    }
    document.fonts?.ready.then(update);
  });
})();
