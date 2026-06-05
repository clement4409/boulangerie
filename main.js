// ==========================================
// MAISON DORÉE — Scripts
// Implements: scroll-driven ContainerInset concept,
// ContainerStagger directional reveals, spring cursor
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

  // Custom cursor removed — system cursor used

  // ----------------------------------------
  // SCROLL PROGRESS BAR — UI UX Pro Max: Storytelling pattern
  // ----------------------------------------
  const scrollProgressBar = document.getElementById('scroll-progress');
  if (scrollProgressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollProgressBar.style.width = `${Math.min(progress, 100)}%`;
    }, { passive: true });
  }

  // ----------------------------------------
  // HEADER STICKY
  // ----------------------------------------
  const header = document.querySelector('header');
  if (header) {
    const updateHeader = () => {
      if (window.scrollY > 60) {
        header.classList.remove('transparent');
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
        header.classList.add('transparent');
      }
    };
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  // ----------------------------------------
  // BURGER / MOBILE NAV — staggered items
  // ----------------------------------------
  const burger = document.querySelector('.burger');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileClose = document.querySelector('.mobile-close');

  if (burger && mobileNav) {
    const navLinks = mobileNav.querySelectorAll('a');

    const openNav = () => {
      mobileNav.classList.add('open');
      burger.classList.add('open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      // Stagger each link in
      navLinks.forEach((a, i) => {
        setTimeout(() => a.classList.add('stagger-visible'), 80 + i * 70);
      });
    };

    const closeNav = () => {
      navLinks.forEach(a => a.classList.remove('stagger-visible'));
      mobileNav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    burger.addEventListener('click', openNav);
    if (mobileClose) mobileClose.addEventListener('click', closeNav);
    navLinks.forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });

    // Swipe right to close mobile nav
    let navTouchStartX = 0;
    mobileNav.addEventListener('touchstart', (e) => { navTouchStartX = e.touches[0].clientX; }, { passive: true });
    mobileNav.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - navTouchStartX;
      if (diff > 72) closeNav();
    }, { passive: true });
  }

  // ----------------------------------------
  // SCROLL-EXPAND HERO
  // Vanilla port of scroll-expansion-hero.tsx
  // UI UX Pro Max: Scroll-Triggered Storytelling
  // bgImage:  photo-1509440159596-0249088772ff
  // mediaSrc: Pexels 8084758 bakery video
  // ----------------------------------------
  const sehHeroEl = document.getElementById('seh-hero');
  if (sehHeroEl) {
    const sehBgEl      = document.getElementById('seh-bg');
    const sehMediaEl   = document.getElementById('seh-media');
    const sehOverlayEl = document.getElementById('seh-media-overlay');
    const sehTitleL    = document.getElementById('seh-title-l');
    const sehTitleR    = document.getElementById('seh-title-r');
    const sehDateEl    = document.getElementById('seh-date');
    const sehContentEl = document.getElementById('seh-content');

    let sehProgress  = 0;
    let sehExpanded  = false;
    let sehTouchY    = 0;

    const sehIsMobile = () => window.innerWidth < 768;

    // Respects prefers-reduced-motion: skip animation, show content immediately
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      sehProgress = 1;
      sehExpanded = true;
      if (sehContentEl) { sehContentEl.classList.add('visible'); sehContentEl.removeAttribute('aria-hidden'); }
    }

    function updateSEH() {
      const p   = sehProgress;
      const mob = sehIsMobile();
      const maxW = window.innerWidth  * 0.95;
      const maxH = window.innerHeight * 0.85;
      const w  = Math.min(300 + p * (mob ? 650 : 1250), maxW);
      const h  = Math.min(400 + p * (mob ? 200 : 400),  maxH);
      const tx = p * (mob ? 180 : 150); // vw units for translateX
      const r  = (16 * (1 - p)).toFixed(1);

      if (sehBgEl)      sehBgEl.style.opacity      = (1 - p).toFixed(3);
      if (sehMediaEl) {
        sehMediaEl.style.width        = w + 'px';
        sehMediaEl.style.height       = h + 'px';
        sehMediaEl.style.borderRadius = r + 'px';
        const sh = (50 * (1 - p)).toFixed(0);
        sehMediaEl.style.boxShadow    = `0 0 ${sh}px rgba(0,0,0,${(0.4*(1-p)).toFixed(2)})`;
      }
      if (sehOverlayEl) {
        // 1.0 au départ (gradient complet) → 0.25 plein écran (étalage visible mais voilé)
        sehOverlayEl.style.opacity = Math.max(0.25, 1 - p * 0.75).toFixed(3);
      }

      const labelOp = Math.max(0, 1 - p * 2).toFixed(3);
      if (sehTitleL)   sehTitleL.style.transform   = `translateX(-${tx.toFixed(1)}vw)`;
      if (sehTitleR)   sehTitleR.style.transform   = `translateX(${tx.toFixed(1)}vw)`;
      if (sehDateEl) {
        sehDateEl.style.transform = `translateX(-${tx.toFixed(1)}vw)`;
        sehDateEl.style.opacity   = labelOp;
      }
    }

    function sehSetExpanded(val) {
      sehExpanded = val;
      if (sehContentEl) {
        if (val) {
          sehContentEl.classList.add('visible');
          sehContentEl.removeAttribute('aria-hidden');
        } else {
          sehContentEl.classList.remove('visible');
          sehContentEl.setAttribute('aria-hidden', 'true');
        }
      }
    }

    // Wheel (desktop scroll)
    window.addEventListener('wheel', function(e) {
      if (prefersReducedMotion) return;
      if (sehExpanded && e.deltaY < 0 && window.scrollY <= 5) {
        // Scrolling UP at top → begin collapse
        sehSetExpanded(false);
        e.preventDefault();
      } else if (!sehExpanded) {
        e.preventDefault();
        sehProgress = Math.min(Math.max(sehProgress + e.deltaY * 0.0009, 0), 1);
        if (sehProgress >= 1)    sehSetExpanded(true);
        else if (sehProgress < 0.75) sehSetExpanded(false);
        updateSEH();
      }
    }, { passive: false });

    // Keep page at y=0 while hero not fully expanded
    window.addEventListener('scroll', function() {
      if (!sehExpanded) {
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        document.documentElement.style.scrollBehavior = '';
      }
    });

    // Touch (mobile)
    window.addEventListener('touchstart', function(e) {
      if (!prefersReducedMotion) sehTouchY = e.touches[0].clientY;
    }, { passive: false });

    window.addEventListener('touchmove', function(e) {
      if (prefersReducedMotion || !sehTouchY) return;
      const y     = e.touches[0].clientY;
      const delta = sehTouchY - y;

      if (sehExpanded && delta < -20 && window.scrollY <= 5) {
        sehSetExpanded(false);
        e.preventDefault();
      } else if (!sehExpanded) {
        e.preventDefault();
        const factor = delta < 0 ? 0.008 : 0.005;
        sehProgress  = Math.min(Math.max(sehProgress + delta * factor, 0), 1);
        if (sehProgress >= 1)         sehSetExpanded(true);
        else if (sehProgress < 0.75)  sehSetExpanded(false);
        updateSEH();
        sehTouchY = y;
      }
    }, { passive: false });

    window.addEventListener('touchend', () => { sehTouchY = 0; });

    // Initial render
    if (!prefersReducedMotion) updateSEH();
  }

  // ----------------------------------------
  // HERO VIDEO SCROLL EXPAND — histoire.html
  // Drives clip-path: inset(35% 42% ...) → inset(0% 0% ... round 16px)
  // as user scrolls through #hv-section
  // ----------------------------------------
  const hvSection   = document.getElementById('hv-section');
  const hvInset     = document.getElementById('hv-inset');
  const hvTextBlock = document.getElementById('hv-text-block');
  const hvReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hvSection && hvInset && !hvReducedMotion) {
    let hvRaf = false;

    function lerpHV(a, b, t) { return a + (b - a) * t; }

    function updateHV() {
      hvRaf = false;
      const scrolled  = -hvSection.getBoundingClientRect().top;
      const textH     = hvTextBlock ? hvTextBlock.offsetHeight : 0;
      // sticky begins when text scrolls away; section ends at sectionH - viewH
      const animStart = textH * 0.25;
      const animEnd   = hvSection.offsetHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, (scrolled - animStart) / Math.max(1, animEnd - animStart)));

      const insetY = lerpHV(35, 0, p);
      const insetX = lerpHV(42, 0, p);
      const radius = lerpHV(1000, 16, p);
      const ty     = lerpHV(-15, 0, p);

      hvInset.style.clipPath  = `inset(${insetY.toFixed(1)}% ${insetX.toFixed(1)}% ${insetY.toFixed(1)}% ${insetX.toFixed(1)}% round ${radius.toFixed(0)}px)`;
      hvInset.style.transform = `translateY(${ty.toFixed(1)}%)`;
    }

    window.addEventListener('scroll', () => {
      if (!hvRaf) { hvRaf = true; requestAnimationFrame(updateHV); }
    }, { passive: true });
    window.addEventListener('resize', updateHV, { passive: true });
    updateHV();
  }

  // Stagger reveal for hv-text items
  const hvStagger = document.getElementById('hv-stagger');
  if (hvStagger) {
    const hvItems = hvStagger.querySelectorAll('.hv-item');
    const hvObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        hvItems.forEach((item, i) => {
          setTimeout(() => item.classList.add('hv-visible'), i * 160);
        });
        hvObs.disconnect();
      }
    }, { threshold: 0.15 });
    hvObs.observe(hvStagger);
  }

  // ----------------------------------------
  // SCROLL REVEAL
  // ----------------------------------------
  const revealSelectors = [
    '.reveal', '.reveal-top', '.reveal-bottom',
    '.reveal-left', '.reveal-right', '.reveal-blur', '.reveal-z'
  ].join(', ');

  const revealEls = document.querySelectorAll(revealSelectors);
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // release after firing
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  // ----------------------------------------
  // PRODUCT GRID AUTO-STAGGER
  // Cards in 3-col grids stagger by column position
  // ----------------------------------------
  const fullGrid = document.querySelector('.products-full-grid');
  if (fullGrid) {
    fullGrid.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.transitionDelay = `${(i % 3) * 0.09}s`;
    });
  }

  // ----------------------------------------
  // INNER PAGE HERO PARALLAX + LOAD REVEAL
  // ----------------------------------------
  const innerHero = document.querySelector('.products-page-hero, .page-hero');
  if (innerHero) {
    // Trigger hero content reveal
    requestAnimationFrame(() => document.body.classList.add('hero-loaded'));

    // Parallax: background drifts at 0.3× scroll speed
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        innerHero.style.backgroundPositionY = `calc(center top + ${(scrolled * 0.28).toFixed(1)}px)`;
      }, { passive: true });
    }
  }

  // ----------------------------------------
  // ANNOUNCEMENT BAR
  // ----------------------------------------
  const announcementBar = document.getElementById('announcement-bar');
  const announcementClose = document.querySelector('.announcement-close');
  if (announcementBar) {
    document.body.classList.add('has-announcement');
    if (announcementClose) {
      announcementClose.addEventListener('click', () => {
        announcementBar.classList.add('hidden');
        document.querySelector('header')?.classList.add('announcement-gone');
        document.body.classList.remove('has-announcement');
        sessionStorage.setItem('announcementDismissed', '1');
      });
    }
    if (sessionStorage.getItem('announcementDismissed') === '1') {
      announcementBar.classList.add('hidden');
      document.querySelector('header')?.classList.add('announcement-gone');
      document.body.classList.remove('has-announcement');
    }
  }

  // ----------------------------------------
  // BACK TO TOP
  // ----------------------------------------
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    }, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ----------------------------------------
  // MOBILE CTA BAR — apparaît après le premier scroll
  // ----------------------------------------
  const mobileCta = document.getElementById('mobile-cta-bar');
  if (mobileCta && window.innerWidth <= 768) {
    let ctaShown = false;
    window.addEventListener('scroll', () => {
      if (!ctaShown && window.scrollY > 120) {
        mobileCta.classList.add('visible');
        ctaShown = true;
      }
    }, { passive: true });
  }

  // ----------------------------------------
  // RIPPLE EFFECT on CTA buttons
  // ----------------------------------------
  document.querySelectorAll('.btn-primary, .btn-dark, .btn-header').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const circle = document.createElement('span');
      circle.classList.add('ripple-circle');
      const rect = btn.getBoundingClientRect();
      circle.style.left = (e.clientX - rect.left) + 'px';
      circle.style.top  = (e.clientY - rect.top)  + 'px';
      btn.appendChild(circle);
      circle.addEventListener('animationend', () => circle.remove());
    });
  });

  // ----------------------------------------
  // MAGNETIC BUTTONS
  // Pull buttons toward the cursor on hover
  // ----------------------------------------
  const magneticBtns = document.querySelectorAll('.btn-primary, .btn-dark, .btn-header, .btn-secondary');
  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width  / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      btn.style.transform = `translate(${(x * 0.22).toFixed(1)}px, ${(y * 0.22).toFixed(1)}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.55s cubic-bezier(0.34,1.56,0.64,1)';
      setTimeout(() => { btn.style.transition = ''; }, 550);
    });
  });

  // ----------------------------------------
  // CURSOR GLOW — dark sections
  // Radial gradient follows pointer on .values-section and .cta-section
  // ----------------------------------------
  const glowSections = document.querySelectorAll('.values-section, .cta-section, [data-glow]');
  glowSections.forEach(section => {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    section.insertBefore(glow, section.firstChild);

    let glowRaf = null;
    section.addEventListener('mousemove', (e) => {
      if (glowRaf) cancelAnimationFrame(glowRaf);
      glowRaf = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        glow.style.left = (e.clientX - rect.left)  + 'px';
        glow.style.top  = (e.clientY - rect.top)   + 'px';
        glow.style.opacity = '1';
      });
    }, { passive: true });

    section.addEventListener('mouseleave', () => {
      glow.style.opacity = '0';
    });
  });

  // ----------------------------------------
  // PAGE TRANSITION — fade rapide
  // ----------------------------------------
  const overlay = document.createElement('div');
  overlay.className = 'page-transition-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);

  // Entrée : l'overlay part opaque puis disparaît vite
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.add('revealed');
    });
  });

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.includes('://')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.classList.remove('revealed');
      setTimeout(() => { window.location.href = href; }, 200);
    });
  });

  // ----------------------------------------
  // PARALLAX — story section image
  // ----------------------------------------
  const storyImage = document.querySelector('.story-image');
  if (storyImage) {
    const storyVideo = storyImage.querySelector('video');
    if (storyVideo) {
      const updateParallax = () => {
        const rect = storyImage.getBoundingClientRect();
        const ratio = 1 - (rect.top + rect.height) / (window.innerHeight + rect.height);
        const shift = (ratio - 0.5) * 60;
        storyVideo.style.transform = `translateY(${shift.toFixed(1)}px)`;
      };
      window.addEventListener('scroll', updateParallax, { passive: true });
      updateParallax();
    }
  }

  // ----------------------------------------
  // TÉMOIGNAGES CAROUSEL
  // ----------------------------------------
  const testimonialsTrack = document.querySelector('.testimonials-track');
  const tDots = document.querySelectorAll('.t-dot');
  const tPrev = document.querySelector('.t-prev');
  const tNext = document.querySelector('.t-next');
  let currentT = 0;
  let tTimer;

  function goToTestimonial(index) {
    if (!testimonialsTrack) return;
    const total = tDots.length;
    currentT = (index + total) % total;
    testimonialsTrack.style.transform = `translateX(-${currentT * 100}%)`;
    tDots.forEach((d, i) => {
      d.classList.toggle('active', i === currentT);
      d.setAttribute('aria-selected', i === currentT ? 'true' : 'false');
    });
  }

  if (testimonialsTrack) {
    goToTestimonial(0);
    tTimer = setInterval(() => goToTestimonial(currentT + 1), 4500);

    const resetTimer = () => {
      clearInterval(tTimer);
      tTimer = setInterval(() => goToTestimonial(currentT + 1), 4500);
    };

    tDots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goToTestimonial(i); resetTimer(); });
    });
    if (tPrev) tPrev.addEventListener('click', () => { goToTestimonial(currentT - 1); resetTimer(); });
    if (tNext) tNext.addEventListener('click', () => { goToTestimonial(currentT + 1); resetTimer(); });

    // Keyboard navigation
    document.querySelector('.testimonials-section')?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { goToTestimonial(currentT - 1); resetTimer(); }
      if (e.key === 'ArrowRight') { goToTestimonial(currentT + 1); resetTimer(); }
    });

    // Touch swipe on testimonials
    let tTouchX = 0;
    testimonialsTrack.addEventListener('touchstart', (e) => { tTouchX = e.touches[0].clientX; }, { passive: true });
    testimonialsTrack.addEventListener('touchend', (e) => {
      const diff = tTouchX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? goToTestimonial(currentT + 1) : goToTestimonial(currentT - 1);
        resetTimer();
      }
    });
  }

  // ----------------------------------------
  // COUNTER ANIMATION — for stats
  // ----------------------------------------
  function animateCounter(el) {
    const target = el.dataset.target;
    if (!target) return;
    const isPercent = target.includes('%');
    const isMinus = target.includes('-');
    const numStr = target.replace(/[^0-9]/g, '');
    const num = parseInt(numStr, 10);
    if (isNaN(num)) return;
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * num);
      let display = '';
      if (isMinus) display += '-';
      display += current;
      if (isPercent) display += '%';
      else if (target.includes('+')) display += '+';
      el.textContent = display;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counters = document.querySelectorAll('[data-counter]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = 'true';
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObserver.observe(el));

  // ----------------------------------------
  // FILTER PRODUITS
  // ----------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('[data-category]');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      productCards.forEach((card, i) => {
        if (cat === 'all' || card.dataset.category === cat) {
          card.style.display = '';
          card.style.animationDelay = `${(i % 6) * 0.05}s`;
          card.style.animation = 'fadeInUp 0.5s var(--ease-expo) forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ----------------------------------------
  // RECHERCHE INSTANTANÉE
  // ----------------------------------------
  const searchInput = document.querySelector('.search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      productCards.forEach(card => {
        const name = card.querySelector('.product-card-name')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('.product-card-desc')?.textContent.toLowerCase() || '';
        const show = !query || name.includes(query) || desc.includes(query);
        card.style.display = show ? '' : 'none';
      });
    });
  }

  // ----------------------------------------
  // FORMULAIRE CONTACT
  // ----------------------------------------
  const contactForm = document.querySelector('.contact-form form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('[type="submit"]');
      if (btn) {
        btn.disabled = true;
        const origText = btn.querySelector('span')?.textContent;
        if (btn.querySelector('span')) btn.querySelector('span').textContent = 'Envoi en cours...';
        setTimeout(() => {
          showNotification('Message envoyé ! Nous vous répondrons sous 24h.');
          contactForm.reset();
          btn.disabled = false;
          if (btn.querySelector('span') && origText) btn.querySelector('span').textContent = origText;
        }, 800);
      }
    });
  }

  // ----------------------------------------
  // NOTIFICATION
  // ----------------------------------------
  function showNotification(msg) {
    let notif = document.querySelector('.notification');
    if (!notif) {
      notif = document.createElement('div');
      notif.className = 'notification';
      notif.setAttribute('role', 'status');
      notif.setAttribute('aria-live', 'polite');
      document.body.appendChild(notif);
    }
    notif.textContent = msg;
    notif.classList.add('show');
    setTimeout(() => notif.classList.remove('show'), 4500);
  }

  // ----------------------------------------
  // NAV ACTIVE STATE
  // ----------------------------------------
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a, .mobile-nav a').forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
      link.classList.add('active');
    }
  });

});

// Keyframes injected dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);
