'use strict';

const root = document.documentElement;
const languageButtons = document.querySelectorAll('.locale-switch button');
const t = (english, french) => root.lang === 'fr' ? french : english;
const localeUpdates = [];
function remember(key, value) {
  try { localStorage.setItem('portfolio-' + key, value); } catch {}
}

// Keep references to text nodes so a language change preserves links, icons,
// video playback, focus and any message already typed into the form.
function collectTranslations(scope) {
  for (const element of scope.querySelectorAll('[data-fr]')) {
    const text = [...element.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
    const english = text.data;
    const french = english.replace(english.trim(), element.dataset.fr);
    localeUpdates.push(() => { text.data = t(english, french); });
  }
  for (const attribute of ['alt', 'placeholder', 'aria-label', 'title', 'content', 'href']) {
    for (const element of scope.querySelectorAll('[data-fr-' + attribute + ']')) {
      const english = element.getAttribute(attribute);
      const french = element.getAttribute('data-fr-' + attribute);
      localeUpdates.push(() => element.setAttribute(attribute, t(english, french)));
    }
  }
}
collectTranslations(document);


function syncLanguage() {
    localeUpdates.forEach(update => update());
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.lang === root.lang)));
    updateThemeIcon(root.dataset.theme);
    const nav = document.getElementById('nav-toggle');
    nav.setAttribute('aria-label', nav.getAttribute('aria-expanded') === 'true'
        ? t('Close navigation', 'Fermer le menu') : t('Open navigation', 'Ouvrir le menu'));
}
languageButtons.forEach(button => button.addEventListener('click', () => {
    if (root.lang === button.lang) return;
    root.lang = button.lang;
    remember('lang', root.lang);
    syncLanguage();
}));
syncLanguage();
document.querySelector('.locale-switch').hidden = false;

/* ============================================
   PORTFOLIO SCRIPT - INTERACTIVE FEATURES
   ============================================ */

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    optimizePerformanceForDevice();
    createParticles();
    initTypingAnimation();
    initScrollProgress();
    initScrollReveal();
    // Project hover and drawers are handled in interactions.js.
    initContactForm();
    initCustomCursor();
    initNavigation();
    initDocuments();
    initCurrentYear();
});

// ============================================
// THEME TOGGLE
// ============================================

function initTheme() {
    const themeBtn = document.getElementById('theme-btn');
    const html = document.documentElement;
    if (!themeBtn) return;
    
    themeBtn.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        try { localStorage.setItem('theme', newTheme); } catch {}
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeBtn = document.getElementById('theme-btn');
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('i');
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#091413' : '#F5F7F6';
    if (theme === 'dark') {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        themeBtn.setAttribute('aria-label', t('Switch to light theme', 'Passer au mode clair'));
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        themeBtn.setAttribute('aria-label', t('Switch to dark theme', 'Passer au mode sombre'));
    }
}

// ============================================
// PARTICLE BACKGROUND
// ============================================

function createParticles() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const container = document.getElementById('particles');
    if (!container) return;

    const particleCount = window.innerWidth < 768 ? 18 : 36;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 3 + 1;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const duration = Math.random() * 15 + 10;
        const delay = Math.random() * 5;
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${x}%;
            top: ${y}%;
            background: radial-gradient(circle, rgba(64, 138, 113, 0.8), rgba(176, 228, 204, 0.3));
            border-radius: 50%;
            animation: particleFloat ${duration}s infinite linear;
            animation-delay: ${delay}s;
            box-shadow: 0 0 ${size * 5}px rgba(64, 138, 113, 0.6);
        `;
        
        container.appendChild(particle);
    }
    
    // Add particle float animation
    if (!document.querySelector('style[data-particles]')) {
        const style = document.createElement('style');
        style.setAttribute('data-particles', 'true');
        style.textContent = `
            @keyframes particleFloat {
                0% {
                    transform: translateY(0px) translateX(0px);
                    opacity: 0;
                }
                10% {
                    opacity: 0.5;
                }
                90% {
                    opacity: 0.5;
                }
                100% {
                    transform: translateY(-100vh) translateX(100px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ============================================
// TYPING ANIMATION
// ============================================

function initTypingAnimation() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;

    if (window.innerWidth < 768 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    
    const text = typingElement.textContent;
    typingElement.textContent = '';
    
    let index = 0;
    const speed = 65;
    
    function type() {
        if (index < text.length) {
            typingElement.textContent += text.charAt(index);
            index++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// ============================================
// SCROLL PROGRESS INDICATOR
// ============================================

function initScrollProgress() {
    const progressBar = document.querySelector('.scroll-progress');
    if (!progressBar) return;
    let ticking = false;
    
    const updateProgress = () => {
        const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = windowHeight > 0 ? (window.scrollY / windowHeight) * 100 : 0;
        progressBar.style.width = scrolled + '%';
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });

    updateProgress();
}

// ============================================
// SCROLL REVEAL ANIMATIONS
// ============================================

function initScrollReveal() {
    const sections = document.querySelectorAll('.section');
    const cards = document.querySelectorAll('.glass-card, .project-card');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        [...sections, ...cards].forEach(element => {
            element.style.opacity = '1';
            element.style.animation = 'none';
        });
        return;
    }
    
    const observerOptions = {
        threshold: 0,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.animation = 'fadeInUp 300ms ease-out both';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        section.style.opacity = '0';
        observer.observe(section);
    });
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.animationDelay = ((Array.from(card.parentElement.children).indexOf(card) % 4) * 60) + 'ms';
        observer.observe(card);
    });
}

// ============================================
// CONTACT FORM

function initContactForm() {
    const form = document.getElementById('contact-form');
    const submit = form.querySelector('[type="submit"]');
    const copy = document.querySelector('.copy-address');
    const address = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7);
    copy.hidden = false;
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(address);
            showNotification(t('Email address copied.', 'Adresse e-mail copiée.'), 'success');
        } catch {
            window.prompt(t('Copy my email address', 'Copier mon adresse e-mail'), address);
        }
    });
    form.addEventListener('input', event => event.target.setCustomValidity(''));
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const fields = [...form.querySelectorAll('input,textarea')];
        for (const field of fields) {
            field.value = field.value.trim();
            const tooShort = field.minLength > 0 && field.value.length < field.minLength;
            field.setCustomValidity(tooShort ? t('Please enter at least ' + field.minLength + ' characters.',
                'Veuillez saisir au moins ' + field.minLength + ' caractères.') : '');
        }
        if (!form.reportValidity()) return;
        const params = Object.fromEntries(new FormData(form));
        params.from_name = params.name;
        params.reply_to = params.email;
        submit.disabled = true;
        fields.forEach(field => field.readOnly = true);
        form.setAttribute('aria-busy', 'true');
        submit.lastChild.data = t(' Sending…', ' Envoi en cours…');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
                body: JSON.stringify({ service_id: 'service_2mr8fjj', template_id: 'template_58offpv',
                    user_id: 'E8AE3XeLDDH8czRCU', template_params: params })
            });
            if (!response.ok) throw new Error('Delivery not confirmed');
            form.reset();
            showNotification(t('Message sent successfully!', 'Message envoyé !'), 'success');
        } catch {
            showNotification(t('Delivery could not be confirmed. Please try again or copy my email address.',
                'Envoi non confirmé. Réessayez ou copiez mon adresse e-mail.'), 'error');
        } finally {
            clearTimeout(timeout);
            submit.disabled = false;
            fields.forEach(field => field.readOnly = false);
            form.removeAttribute('aria-busy');
            submit.lastChild.data = t(' Send Message', ' Envoyer le message');
        }
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.setAttribute('role', type === 'error' ? 'alert' : 'status');
    notification.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    
    const isMobile = window.innerWidth < 768;
    const position = isMobile ? 'top: 100px; left: 1rem; right: 1rem; max-width: none;' : 'top: 80px; right: 20px; max-width: 300px;';
    
    notification.style.cssText = `
        position: fixed;
        ${position}
        background: ${type === 'success' ? 'rgba(64, 138, 113, 0.95)' : 'rgba(200, 50, 50, 0.95)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        backdrop-filter: blur(10px);
        border: 1px solid ${type === 'success' ? 'rgba(176, 228, 204, 0.5)' : 'rgba(255, 100, 100, 0.5)'};
        box-shadow: 0 0 20px rgba(64, 138, 113, 0.3);
        z-index: 2000;
        animation: slideIn 0.3s ease-out;
        word-wrap: break-word;
        overflow-wrap: break-word;
        font-size: ${isMobile ? '0.9rem' : '1rem'};
        text-align: center;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Add slide animations for notifications
if (!document.querySelector('style[data-notifications]')) {
    const style = document.createElement('style');
    style.setAttribute('data-notifications', 'true');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// CUSTOM CURSOR GLOW
// ============================================

function initCustomCursor() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) {
        return;
    }

    const cursorGlow = document.createElement('div');
    cursorGlow.style.cssText = `
        position: fixed;
        width: 40px;
        height: 40px;
        background: radial-gradient(circle, rgba(176, 228, 204, 0.4) 0%, transparent 70%);
        border: 2px solid rgba(64, 138, 113, 0.6);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        display: none;
        box-shadow: 0 0 30px rgba(64, 138, 113, 0.3);
        transform: translate3d(-50%, -50%, 0);
        will-change: transform;
    `;
    
    document.body.appendChild(cursorGlow);
    let mouseX = 0;
    let mouseY = 0;
    let cursorTicking = false;
    
    document.addEventListener('mousemove', (e) => {
        cursorGlow.style.display = 'block';
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!cursorTicking) {
            window.requestAnimationFrame(() => {
                cursorGlow.style.left = mouseX + 'px';
                cursorGlow.style.top = mouseY + 'px';
                cursorTicking = false;
            });
            cursorTicking = true;
        }
    }, { passive: true });
    
    document.addEventListener('mouseleave', () => {
        cursorGlow.style.display = 'none';
    });
    
    // Hide cursor on interactive elements
    document.addEventListener('mouseover', (e) => {
        if (e.target.matches('a, button, input, textarea, [role="button"]')) {
            cursorGlow.style.opacity = '0.5';
            cursorGlow.style.borderColor = 'rgba(176, 228, 204, 0.8)';
        } else {
            cursorGlow.style.opacity = '1';
            cursorGlow.style.borderColor = 'rgba(64, 138, 113, 0.6)';
        }
    });
}

// ============================================
// NAVIGATION HIGHLIGHT
// ============================================

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const sections = document.querySelectorAll('section[id]');
    if (!navLinks.length) return;

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? t('Close navigation', 'Fermer le menu') : t('Open navigation','Ouvrir le menu'));
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', t('Open navigation', 'Ouvrir le menu'));
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', t('Open navigation', 'Ouvrir le menu'));
                navToggle.focus();
            }
        });
    }

    const updateActiveLink = () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 220 && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            const isActive = link.getAttribute('href').slice(1) === current;
            link.classList.toggle('active', isActive);
        });
    };
    
    window.addEventListener('scroll', debounce(updateActiveLink, 50), { passive: true });
    updateActiveLink();
}

// ============================================
// RESPONSIVE ADJUSTMENTS
// ============================================

function handleResize() {
    const isMobile = window.innerWidth < 768;
    
    // Adjust particle count on resize
    if (isMobile && document.querySelectorAll('.particle').length > 18) {
        const particles = document.querySelectorAll('.particle');
        for (let i = 18; i < particles.length; i++) {
            particles[i].remove();
        }
    }
}

window.addEventListener('resize', debounce(handleResize, 150));

// ============================================
// PERFORMANCE OPTIMIZATION FOR LOW-END DEVICES
// ============================================

function optimizePerformanceForDevice() {
    // Detect if device has limited resources
    const isMobileDevice = window.innerWidth < 768;
    const supportsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (isMobileDevice) {
        // Reduce animation complexity
        document.documentElement.style.setProperty('--trans-normal', '200ms cubic-bezier(0.4, 0, 0.2, 1)');
        document.documentElement.style.setProperty('--trans-slow', '300ms cubic-bezier(0.4, 0, 0.2, 1)');
    }
    
    if (supportsReducedMotion) {
        // Disable all animations for accessibility
        document.documentElement.style.setProperty('--trans-fast', '0ms');
        document.documentElement.style.setProperty('--trans-normal', '0ms');
        document.documentElement.style.setProperty('--trans-slow', '0ms');
    }
}

// ============================================
// DEBOUNCE UTILITY
// ============================================

function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

// ============================================
// ACCESSIBILITY
// ============================================

// Add keyboard navigation for theme toggle
document.addEventListener('keydown', (e) => {
    if (e.key === 't' && e.ctrlKey) {
        e.preventDefault();
        const themeBtn = document.getElementById('theme-btn');
        if (themeBtn) themeBtn.click();
    }
});

function initCurrentYear() {
    const year = document.getElementById('current-year');
    if (year) {
        year.textContent = new Date().getFullYear();
    }
}

// ============================================
const connection = navigator.connection;
const canPrefetch = !connection?.saveData && !/2g/.test(connection?.effectiveType || '');

// Warm the HTTP cache for the selected document, keeping a normal URL for
// the browser's PDF viewer, sharing, and the no-JavaScript fallback.
const pendingDocuments = new Set();
async function prepareDocument(link) {
  const url = link.href;
  if (!canPrefetch || !/^https?:$/.test(link.protocol) || pendingDocuments.has(url)) return;
  pendingDocuments.add(url);
  try {
    const response = await fetch(url, {priority:'low'});
    if (response.ok) await response.blob();
  } catch {
    // A failed speculative request must never prevent normal navigation.
  } finally {
    pendingDocuments.delete(url);
  }
}

function prepareOnIntent(link) {
  let timer;
  const start = () => {
    clearTimeout(timer);
    timer = setTimeout(() => prepareDocument(link), 160);
  };
  link.addEventListener('pointerenter', start);
  link.addEventListener('focus', start);
  link.addEventListener('pointerleave', () => clearTimeout(timer));
  link.addEventListener('blur', () => clearTimeout(timer));
  link.addEventListener('click', () => clearTimeout(timer));
}


function initDocuments() {
  const viewer = document.querySelector('.document-view');
  const pane = viewer.querySelector('.viewer-body');
  const caption = document.getElementById('viewer-title');
  viewer.querySelector('header button').onclick = () => viewer.close();
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const {left, right, top, bottom} = viewer.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) pane.replaceChildren();
  });
  document.querySelectorAll('.project-links a[href$=".pdf"]').forEach(prepareOnIntent);
  const warm = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (isIntersecting) {
        target.dispatchEvent(new Event('warm-preview'));
        warm.unobserve(target);
      }
    });
  }, {rootMargin:'1050px'});

  document.querySelectorAll('.certificate-download, a[href*="Issa-Bengassem-CV.pdf"]').forEach(link => {
    const preview = new Image();
    preview.fetchPriority = 'low';
    const full = 'assets/previews/' + link.pathname.split('/').pop().replace(/\.\w+$/, '.webp') + link.search;
    const mobileCV = !link.closest('.certificate-card') && matchMedia('(max-width: 600px)').matches;
    const load = () => {
      if (!preview.src) preview.src = mobileCV ? 'assets/previews/CV-mobile.webp' + link.search : full;
    };
    link.setAttribute('aria-haspopup', 'dialog');
    link.querySelector('.sr-only')?.remove();
    link.addEventListener('focus', load);
    link.addEventListener('pointerenter', load);
    link.addEventListener('warm-preview', load);
    prepareOnIntent(link);
    if (canPrefetch) {
      if (link.closest('#hero')) {
        load();
      } else if (warm) warm.observe(link);
    }
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.closest('.certificate-card')?.querySelector('h3')?.textContent || 'Issa Bengassem — CV';
      preview.alt = title;
      preview.fetchPriority = 'high';
      load();
      prepareDocument(link);
      const original = document.createElement('a');
      original.href = link.href;
      original.target = '_blank';
      original.rel = 'noopener noreferrer';
      original.textContent = link.pathname.endsWith('.pdf') ? t('Open PDF ↗', 'Ouvrir le PDF ↗') : t('Open image ↗', 'Ouvrir l’image ↗');
      const save = document.createElement('a');
      save.href = link.dataset.download || link.href;
      save.download = '';
      save.textContent = t('Download', 'Télécharger');
      const zoom = document.createElement('button');
      zoom.textContent = t('Zoom in', 'Agrandir');
      preview.classList.remove('zoomed');
      preview.onclick = zoom.onclick = () => {
        zoom.textContent = preview.classList.toggle('zoomed') ? t('Fit page', 'Ajuster') : t('Zoom in', 'Agrandir');
        if (mobileCV && preview.src.includes('/CV-mobile.webp')) preview.src = full;
      };
      const controls = document.createElement('div');
      controls.className = 'preview-tools';
      controls.append(zoom, original, save);
      const sheet = document.createElement('div');
      sheet.className = 'sheet';
      const status = document.createElement('span');
      status.setAttribute('role', 'status');
      status.textContent = t('Loading preview…', 'Chargement de l’aperçu…');
      sheet.append(status, preview);
      const update = () => {
        if (preview.parentElement !== sheet || !preview.complete) return;
        status.hidden = Boolean(preview.naturalWidth);
        zoom.hidden = !preview.naturalWidth;
        if (!preview.naturalWidth) {
          status.textContent = t('Preview unavailable. Open or download the original above.', 'Aperçu indisponible. Ouvrez ou téléchargez le fichier ci-dessus.');
          preview.remove();
        }
      };
      preview.onload = preview.onerror = update;
      update();
      pane.replaceChildren(controls, sheet);
      caption.textContent = title;
      viewer.showModal();
    });
  });
}
