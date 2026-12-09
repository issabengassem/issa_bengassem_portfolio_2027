document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dialog = document.createElement('dialog');
    dialog.className = 'project-drawer';
    dialog.setAttribute('aria-labelledby', 'drawer-title');
    dialog.innerHTML = '<button class="drawer-close" aria-label="Close project details">×</button><div class="drawer-content"></div>';
    document.body.append(dialog);
    const content = dialog.querySelector('.drawer-content');
    let opener;
    const close = () => dialog.close();
    dialog.querySelector('button').addEventListener('click', close);
    dialog.addEventListener('click', event => {
        if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) close();
    });
    dialog.addEventListener('close', () => {
        document.body.classList.remove('drawer-open');
        opener?.focus();
    });
    const open = (html, trigger) => {
        opener = trigger;
        content.innerHTML = html;
        content.querySelector('h3, h2').id = 'drawer-title';
        dialog.showModal();
        document.body.classList.add('drawer-open');
        dialog.querySelector('button').focus();
    };
    document.querySelectorAll('.project-card').forEach(card => {
        const button = document.createElement('button');
        button.className = 'project-link details-button';
        button.textContent = 'Project details';
        button.setAttribute('aria-label', 'View details for ' + card.querySelector('h3').textContent);
        button.addEventListener('click', () => {
            const copy = card.querySelector('.project-content').cloneNode(true);
            copy.querySelector('.details-button')?.remove();
            open(copy.innerHTML, button);
        });
        card.querySelector('.project-links').append(button);
        card.addEventListener('click', event => {
            if (!event.target.closest('a, button')) button.click();
        });
    });
    dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const items = [...dialog.querySelectorAll('button, a[href]')];
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    const certificates = document.querySelector('.certificates-grid');
    certificates.classList.add('certificate-slider');
    const controls = document.createElement('div');
    controls.className = 'slider-controls';
    const slides = [...certificates.children];
    let index = 0;
    const move = target => {
        index = Math.max(0, Math.min(slides.length - 1, target));
        certificates.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        dots.forEach((dot, position) => dot.setAttribute('aria-pressed', String(position === index)));
    };
    const previous = document.createElement('button');
    previous.textContent = '‹';
    previous.setAttribute('aria-label', 'Previous certification');
    previous.onclick = () => move(index - 1);
    controls.append(previous);
    const dots = slides.map((slide, position) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', 'Show ' + slide.querySelector('h3').textContent);
        dot.setAttribute('aria-pressed', String(position === 0));
        dot.onclick = () => move(position);
        controls.append(dot);
        return dot;
    });
    const next = document.createElement('button');
    next.textContent = '›';
    next.setAttribute('aria-label', 'Next certification');
    next.onclick = () => move(index + 1);
    controls.append(next);
    certificates.after(controls);
    certificates.addEventListener('scroll', () => {
        const step = slides[1].offsetLeft - slides[0].offsetLeft;
        index = Math.round(certificates.scrollLeft / step);
        dots.forEach((dot, position) => dot.setAttribute('aria-pressed', String(position === index)));
    }, { passive: true });
    certificates.addEventListener('focusin', event => {
        const slide = event.target.closest('.certificate-card');
        if (slide) move(slides.indexOf(slide));
    });

    document.querySelectorAll('#education .timeline-marker').forEach((marker, position) => {
        marker.textContent = position === 0 ? '1' : '✓';
        marker.setAttribute('aria-label', position === 0 ? 'In progress' : 'Completed');
    });
    const languages = document.querySelector('#languages');
    const fills = [...languages.querySelectorAll('.proficiency-fill')];
    const levels = fills.map(fill => fill.style.width);
    if (!reducedMotion.matches) {
        fills.forEach(fill => fill.style.width = '0%');
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                fills.forEach((fill, position) => fill.style.width = levels[position]);
                observer.disconnect();
            }
        });
        observer.observe(languages);
    }

    const top = document.createElement('button');
    top.className = 'back-to-top';
    top.textContent = '↑';
    top.setAttribute('aria-label', 'Back to top');
    top.onclick = () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    document.body.append(top);
    const legal = document.createElement('div');
    legal.className = 'legal-bar';
    const copyright = document.createElement('span');
    copyright.textContent = '© ' + new Date().getFullYear() + ' Issa Bengassem. All rights reserved.';
    legal.append(copyright);
    const notices = {
        Terms: 'This portfolio presents my work and experience. Contact me to discuss permission to reuse portfolio materials.',
        Privacy: 'Contact links open external services, which apply their own privacy policies. Google Fonts and the icon CDN receive network requests when this page loads.',
        'Cookie notice': 'This site stores your theme preference in local storage. External sites linked from the portfolio may use cookies.'
    };
    Object.entries(notices).forEach(([title, message]) => {
        const button = document.createElement('button');
        button.textContent = title;
        button.onclick = () => open('<h2>' + title + '</h2><p>' + message + '</p>', button);
        legal.append(button);
    });
    document.querySelector('footer').append(legal);
    let previousY = window.scrollY;
    let scheduled = false;
    const update = () => {
        const y = window.scrollY;
        document.querySelector('.navbar').classList.toggle('nav-compact', y > 100 && y > previousY);
        top.hidden = y < 500;
        if (!reducedMotion.matches) {
            const progress = Math.min(1, y / document.querySelector('#hero').offsetHeight);
            document.querySelector('.hero-grid-bg').style.transform = 'translateY(' + progress * 45 + 'px)';
            document.querySelector('.hero-title').style.transform = 'translateY(' + progress * -12 + 'px)';
        }
        previousY = y;
        scheduled = false;
    };
    window.addEventListener('scroll', () => {
        if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
});
