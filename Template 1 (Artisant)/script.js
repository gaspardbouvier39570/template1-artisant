(function() {
  'use strict';


  const isLegalPage = document.body.classList.contains('legal-page') ||
                     document.querySelector('.legal-main') !== null;
  const isHomePage = !isLegalPage;


  const elements = {
    logoButton: document.getElementById('logoButton') || document.querySelector('.brand__logo'),
    menuToggle: document.getElementById('menuToggle'),
    mobileMenu: document.getElementById('mobileMenu'),
    header: document.getElementById('site-header') || document.querySelector('.site-header'),
    contactForm: document.getElementById('contactForm'),
    formStatus: document.getElementById('formStatus'),
    yearElement: document.getElementById('year'),
    progressBar: document.getElementById('progressBar')
  };


  const utils = {
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    throttle(func, limit) {
      let inThrottle;
      return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
          func.apply(context, args);
          inThrottle = true;
          setTimeout(() => inThrottle = false, limit);
        }
      };
    }
  };


  function initProgressBar() {
    if (!elements.progressBar) return;

    const updateProgress = utils.throttle(() => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;

      elements.progressBar.style.width = scrollPercent + '%';
    }, 10);

    window.addEventListener('scroll', updateProgress, { passive: true });
  }


  function initLogoScroll() {
    if (!elements.logoButton) return;

    function scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }

    elements.logoButton.addEventListener('click', scrollToTop);
    elements.logoButton.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollToTop();
      }
    });
  }


  function initMobileMenu() {
    if (!elements.menuToggle || !elements.mobileMenu || isLegalPage) return;

    function toggleMenu(e) {
      e.stopPropagation();
      const isOpen = elements.menuToggle.getAttribute('aria-expanded') === 'true';
      const newState = !isOpen;

      elements.menuToggle.setAttribute('aria-expanded', String(newState));
      elements.mobileMenu.setAttribute('aria-hidden', String(!newState));

      if (newState) {
        elements.menuToggle.classList.add('active');
        elements.mobileMenu.style.display = 'block';
        requestAnimationFrame(() => {
          elements.mobileMenu.classList.add('show');
        });
      } else {
        elements.menuToggle.classList.remove('active');
        elements.mobileMenu.classList.remove('show');
        setTimeout(() => {
          if (!elements.mobileMenu.classList.contains('show')) {
            elements.mobileMenu.style.display = 'none';
          }
        }, 300);
      }
    }

    function closeMenu() {
      if (elements.mobileMenu.classList.contains('show')) {
        elements.menuToggle.classList.remove('active');
        elements.mobileMenu.classList.remove('show');
        setTimeout(() => {
          if (!elements.mobileMenu.classList.contains('show')) {
            elements.mobileMenu.style.display = 'none';
          }
        }, 300);
        elements.menuToggle.setAttribute('aria-expanded', 'false');
        elements.mobileMenu.setAttribute('aria-hidden', 'true');
      }
    }

    elements.menuToggle.addEventListener('click', toggleMenu);

    document.addEventListener('click', function(e) {
      if (elements.mobileMenu.classList.contains('show') &&
          !elements.menuToggle.contains(e.target) &&
          !elements.mobileMenu.contains(e.target)) {
        setTimeout(closeMenu, 100);
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeMenu();
      }
    });

    return { closeMenu };
  }


  function initScrollAnimations() {
    if (isLegalPage) return;

    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -10% 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const animatableElements = document.querySelectorAll('.section, .contact');
    animatableElements.forEach(element => {
      observer.observe(element);
    });
  }


  function initSmoothScroll() {
    if (isLegalPage) return;

    const menuMobile = initMobileMenu();

    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href.length <= 1) return;

        e.preventDefault();
        const target = document.querySelector(href);
        if (!target) return;

        if (href === '#section-1') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const headerHeight = elements.header ? elements.header.offsetHeight : 80;
          const targetPosition = target.offsetTop - headerHeight - 20;

          window.scrollTo({
            top: Math.max(0, targetPosition),
            behavior: 'smooth'
          });
        }

        if (menuMobile && menuMobile.closeMenu) {
          menuMobile.closeMenu();
        }
      });
    });
  }


  function initStickyHeader() {
    if (!elements.header) return;

    const handleScroll = utils.throttle(function() {
      if (window.scrollY > 20) {
        elements.header.classList.add('scrolled');
      } else {
        elements.header.classList.remove('scrolled');
      }
    }, 10);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }


function initContactForm() {
  if (!elements.contactForm || !elements.formStatus || isLegalPage) return;

  function showStatus(message, isSuccess = true) {
    elements.formStatus.style.display = 'block';
    elements.formStatus.textContent = message;

    if (isSuccess) {
      elements.formStatus.style.background = 'rgba(16, 185, 129, 0.1)';
      elements.formStatus.style.color = '#065f46';
      elements.formStatus.style.border = '1px solid rgba(16, 185, 129, 0.2)';
    } else {
      elements.formStatus.style.background = 'rgba(239, 68, 68, 0.1)';
      elements.formStatus.style.color = '#7f1d1d';
      elements.formStatus.style.border = '1px solid rgba(239, 68, 68, 0.2)';
    }

    setTimeout(() => {
      elements.formStatus.style.display = 'none';
    }, 8000);
  }

  function validateForm(formData) {
  const name = formData.get('name')?.trim();
  const email = formData.get('email')?.trim();
  const message = formData.get('message')?.trim();
  const honeypot = formData.get('_gotcha');


  if (honeypot) {
    console.warn('Tentative de spam détectée');
    return false;
  }


  if (!name || name.length < 2 || name.length > 100) {
    showStatus('Veuillez entrer un nom valide (2-100 caractères).', false);
    return false;
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    showStatus('Veuillez entrer une adresse email valide.', false);
    return false;
  }

  if (!message || message.length < 15 || message.length > 2000) {
    showStatus('Votre message doit contenir entre 15 et 2000 caractères.', false);
    return false;
  }

  return true;
}


  elements.contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitButton = this.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    elements.formStatus.style.display = 'none';
    const formData = new FormData(this);

    if (!validateForm(formData)) {
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Envoi en cours...';

    try {
      const response = await fetch(this.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        this.reset();
        showStatus('✅ Merci ! Votre demande a été envoyée. Nous vous répondrons dans les plus brefs délais.', true);
      } else {
        showStatus("❌ Une erreur est survenue. Veuillez réessayer plus tard.", false);
      }
    } catch (error) {
      showStatus("❌ Erreur réseau. Veuillez vérifier votre connexion.", false);
    }

    submitButton.disabled = false;
    submitButton.textContent = originalText;
  });
}



  function initCurrentYear() {
    if (elements.yearElement) {
      elements.yearElement.textContent = new Date().getFullYear();
    }
  }


  function initAdvancedAnimations() {
    if (isLegalPage) return;


    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const statNumbers = entry.target.querySelectorAll('.stat-number');
          statNumbers.forEach((stat, index) => {
            const finalValue = parseInt(stat.textContent);
            let currentValue = 0;
            const increment = finalValue / 50;

            const timer = setInterval(() => {
              currentValue += increment;
              if (currentValue >= finalValue) {
                stat.textContent = finalValue + (stat.textContent.includes('+') ? '+' : '') + (stat.textContent.includes('%') ? '%' : '');
                clearInterval(timer);
              } else {
                stat.textContent = Math.floor(currentValue) + (stat.textContent.includes('+') ? '+' : '') + (stat.textContent.includes('%') ? '%' : '');
              }
            }, 40);

            setTimeout(() => clearInterval(timer), 2000 + index * 200);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    });

    const heroStats = document.querySelector('.hero__stats');
    if (heroStats) {
      statsObserver.observe(heroStats);
    }


    const testimonials = document.querySelectorAll('.testimonial');
    testimonials.forEach((testimonial, index) => {
      testimonial.style.animationDelay = `${index * 0.2}s`;
      testimonial.classList.add('fade-in');
    });
  }


  function initInteractiveEffects() {
    if (isLegalPage) return;


    const hero = document.querySelector('.hero');
    if (hero) {
      window.addEventListener('scroll', utils.throttle(() => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.3;
        hero.style.transform = `translateY(${rate}px)`;
      }, 10), { passive: true });
    }


    const mediaElements = document.querySelectorAll('.section__media');
    mediaElements.forEach(media => {
      media.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(0.8) rotateY(5deg)';
        this.style.boxShadow = '0 25px 50px rgba(15, 23, 42, 0.2)';
      });

      media.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(0.8)';
        this.style.boxShadow = '0 10px 30px rgba(15, 23, 42, 0.1)';
      });
    });


    const contactItems = document.querySelectorAll('.contact-info-item');
    contactItems.forEach((item, index) => {
      item.style.animationDelay = `${index * 0.1}s`;
      item.classList.add('fade-in');
    });
  }


  function initCommonFeatures() {

    const instagramLink = document.querySelector('a[aria-label*="Instagram"]');
    if (instagramLink) {
      const svg = instagramLink.querySelector('svg');
      instagramLink.addEventListener('mouseenter', () => {
        if (svg) {
          svg.style.transform = 'scale(1.2) rotate(15deg)';
          svg.style.color = '#E4405F'; // Couleur Instagram
          svg.style.transition = 'all 0.3s ease';
        }
      });
      instagramLink.addEventListener('mouseleave', () => {
        if (svg) {
          svg.style.transform = 'scale(1) rotate(0deg)';
          svg.style.color = 'currentColor';
          svg.style.transition = 'all 0.3s ease';
        }
      });
    }


    document.querySelectorAll('.cta, .home-btn').forEach(button => {
      button.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px) scale(1.02)';
      });

      button.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
      });
    });


    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.innerHTML = '↑';
    scrollTopBtn.className = 'floating-btn';
    scrollTopBtn.style.cssText = `
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s ease;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: none;
      background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-secondary) 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 20px;
      font-weight: bold;
      box-shadow: 0 4px 15px rgba(11, 110, 253, 0.3);
      z-index: 999;
    `;
    scrollTopBtn.title = 'Retour en haut';
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.body.appendChild(scrollTopBtn);

    window.addEventListener('scroll', utils.throttle(() => {
      if (window.pageYOffset > 300) {
        scrollTopBtn.style.opacity = '1';
        scrollTopBtn.style.pointerEvents = 'auto';
      } else {
        scrollTopBtn.style.opacity = '0';
        scrollTopBtn.style.pointerEvents = 'none';
      }
    }, 100), { passive: true });
  }


  function initErrorHandling() {
    window.addEventListener('error', function(e) {
      console.error('Erreur JavaScript:', e.error);
    });

    window.addEventListener('unhandledrejection', function(e) {
      console.error('Promise rejetée:', e.reason);
    });
  }


  function init() {
    try {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
      }


      initErrorHandling();
      initProgressBar();
      initLogoScroll();
      initStickyHeader();
      initCurrentYear();
      initCommonFeatures();


      if (isHomePage) {
        initScrollAnimations();
        initSmoothScroll();
        initContactForm();
        initAdvancedAnimations();
        initInteractiveEffects();
      }


      document.body.setAttribute('data-app-initialized', 'true');


      setTimeout(() => {
        document.body.classList.add('loaded');
      }, 100);

      console.log(`🎨 Site Jean Dupont initialisé avec succès ! (${isHomePage ? 'Page d\'accueil' : 'Page légale'})`);

    } catch (error) {
      console.error('Erreur lors de l\'initialisation:', error);
    }
  }

  init();
})();