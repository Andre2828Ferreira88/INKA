/* ================================================================
   INKA ESTÚDIO — SCRIPT
   ================================================================ */
   

(function () {
  'use strict';

  /* ---------- PAGE LOADER ---------- */
  const loader = document.getElementById('pageLoader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('loaded'), 1400);
  });

  /* ---------- HERO BACKGROUND CANVAS (animated noise particles) ---------- */
  const canvas = document.getElementById('heroBgCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h, particles = [], mouse = { x: -9999, y: -9999 };
    const PARTICLE_COUNT = 80;
    const MAX_DIST = 140;

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.3 + 0.05
        });
      }
    }

    function drawParticles() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,200,195,${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(200,200,195,${0.03 * (1 - dist / MAX_DIST)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }

    resize();
    createParticles();
    drawParticles();
    window.addEventListener('resize', () => { resize(); createParticles(); });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
  }

  /* ---------- HEADER: scroll & hide/show ---------- */
  const header = document.getElementById('siteHeader');
  let lastScroll = 0;
  let headerHidden = false;

  function handleHeaderScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    if (scrollY > lastScroll && scrollY > 300 && !headerHidden) {
      header.classList.add('hidden');
      headerHidden = true;
    } else if (scrollY < lastScroll && headerHidden) {
      header.classList.remove('hidden');
      headerHidden = false;
    }
    lastScroll = scrollY;
  }

  /* ---------- SCROLL PROGRESS BAR ---------- */
  const scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = (window.scrollY / docH) * 100;
    scrollProgress.style.width = pct + '%';
  }

  /* ---------- HERO SCROLL HINT ---------- */
  const scrollHint = document.getElementById('scrollHint');

  function handleScrollHint() {
    if (window.scrollY > 100 && scrollHint) {
      scrollHint.style.opacity = '0';
    }
  }

  /* ---------- HERO IMAGE PARALLAX ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');

  function updateParallax() {
    const scrollY = window.scrollY;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax);
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
  }

  /* ---------- COMBINED SCROLL HANDLER ---------- */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        handleHeaderScroll();
        updateScrollProgress();
        handleScrollHint();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ---------- MOBILE MENU ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileOverlay = document.getElementById('mobileNavOverlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');

  function toggleMobileMenu() {
    menuToggle.classList.toggle('active');
    mobileOverlay.classList.toggle('open');
    document.body.style.overflow = mobileOverlay.classList.contains('open') ? 'hidden' : '';
  }

  menuToggle.addEventListener('click', toggleMobileMenu);
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileOverlay.classList.contains('open')) toggleMobileMenu();
    });
  });

  /* ---------- SMOOTH SCROLL ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealItems = document.querySelectorAll('.reveal-item');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealItems.forEach((item, i) => {
    item.style.transitionDelay = `${(i % 4) * 0.08}s`;
    revealObserver.observe(item);
  });

  /* ---------- PORTFOLIO FILTER ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  const portfolioGrid = document.getElementById('portfolioGrid');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      portfolioItems.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
          item.style.position = '';
          item.style.visibility = '';
        } else {
          item.classList.add('hidden');
          setTimeout(() => {
            if (item.classList.contains('hidden')) {
              item.style.position = 'absolute';
              item.style.visibility = 'hidden';
            }
          }, 400);
        }
      });
    });
  });

  

  /* ---------- LIGHTBOX ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentLightboxIndex = 0;
  let visibleItems = [];

  function getVisibleItems() {
    return Array.from(portfolioItems).filter((i) => !i.classList.contains('hidden'));
  }

  function openLightbox(index) {
    visibleItems = getVisibleItems();
    currentLightboxIndex = index;
    const img = visibleItems[currentLightboxIndex]?.querySelector('img');
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function navigateLightbox(dir) {
    visibleItems = getVisibleItems();
    currentLightboxIndex = (currentLightboxIndex + dir + visibleItems.length) % visibleItems.length;
    const img = visibleItems[currentLightboxIndex]?.querySelector('img');
    if (img) {
      lightboxImg.style.opacity = '0';
      setTimeout(() => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxImg.style.opacity = '1';
      }, 150);
    }
  }

  portfolioItems.forEach((item) => {
    item.addEventListener('click', () => {
      visibleItems = getVisibleItems();
      const idx = visibleItems.indexOf(item);
      if (idx !== -1) openLightbox(idx);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  /* ---------- FAQ ACCORDION ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((fi) => fi.classList.remove('open'));
      faqItems.forEach((fi) => fi.querySelector('.faq-question').setAttribute('aria-expanded', 'false'));
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- TESTIMONIALS CAROUSEL ---------- */
  const track = document.getElementById('testimonialsTrack');
  const testPrev = document.getElementById('testPrev');
  const testNext = document.getElementById('testNext');

  if (track && testPrev && testNext) {
    const scrollAmount = () => {
      const card = track.querySelector('.testimonial-card');
      return card ? card.offsetWidth + 24 : 320;
    };
    testPrev.addEventListener('click', () => track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
    testNext.addEventListener('click', () => track.scrollBy({ left: scrollAmount(), behavior: 'smooth' }));
  }

  /* ---------- COUNTER ANIMATION ---------- */
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        animateCounter(el, target);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach((el) => counterObserver.observe(el));

  function animateCounter(el, target) {
    const duration = 1800;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- WHATSAPP FAB ---------- */
  const whatsappFab = document.getElementById('whatsappFab');
  const fabObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        whatsappFab.classList.add('visible');
      } else {
        whatsappFab.classList.remove('visible');
      }
    });
  }, { threshold: 0.3 });
  const heroSection = document.getElementById('hero');
  if (heroSection) fabObserver.observe(heroSection);

  /* ---------- MOBILE STICKY CTA ---------- */
  const mobileCta = document.getElementById('mobileCta');
  function handleMobileCta() {
    if (window.innerWidth > 768) return;
    if (window.scrollY > 500) {
      mobileCta.classList.add('visible');
    } else {
      mobileCta.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', handleMobileCta, { passive: true });

  /* ---------- FORM HANDLING ---------- */
  const form = document.getElementById('briefingForm');
  const formSuccess = document.getElementById('formSuccess');
  const phoneInput = document.getElementById('formPhone');

  // Phone mask
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        v = `(${v}`;
      }
      e.target.value = v;
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const name = document.getElementById('formName');
      const phone = document.getElementById('formPhone');

      form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('error'));

      if (!name.value.trim()) {
        name.closest('.form-group').classList.add('error');
        valid = false;
      }
      const phoneDigits = phone.value.replace(/\D/g, '');
      if (phoneDigits.length < 10) {
        phone.closest('.form-group').classList.add('error');
        valid = false;
      }

      if (valid) {
        form.style.display = 'none';
        formSuccess.classList.add('show');
        // Here you'd normally send data to a backend or webhook
      }
    });
  }

/* ---------- LAZY LOADING ---------- */
if ('IntersectionObserver' in window) {
  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.style.transition = 'opacity 0.5s';

        if (img.complete) {
          img.style.opacity = '1';
        } else {
          img.style.opacity = '0';
          img.addEventListener('load', () => {
            img.style.opacity = '1';
          }, { once: true });
        }

        imgObserver.unobserve(img);
      }
    });
  }, { rootMargin: '100px' });

  lazyImages.forEach((img) => imgObserver.observe(img));
}



  /* ---------- BUTTON PULSE HIGHLIGHT (strategic CTA draw) ---------- */
  const primaryBtns = document.querySelectorAll('.hero-ctas .btn--primary, .final-cta-actions .btn--primary');
  const pulseObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.animation = 'subtlePulse 2s ease-in-out';
          entry.target.addEventListener('animationend', () => {
            entry.target.style.animation = '';
          }, { once: true });
        }, 800);
        pulseObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.8 });
  primaryBtns.forEach((btn) => pulseObserver.observe(btn));

  // Inject pulse keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes subtlePulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0); }
      50% { box-shadow: 0 0 0 8px rgba(255,255,255,0.08); }
    }
  `;
  document.head.appendChild(style);

})();
