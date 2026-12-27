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
        opener?.focus({preventScroll:true});
    });
    const open = (html, trigger) => {
        opener = trigger;
        content.innerHTML = html;
        content.querySelector('h3, h2').id = 'drawer-title';
        content.querySelectorAll('a[href$=".pdf"]').forEach(prepareOnIntent);
        dialog.showModal();
        dialog.scrollTop = 0;
        document.body.classList.add('drawer-open');
        dialog.querySelector('button').focus();
    };
    document.querySelectorAll('.project-card').forEach(card => {
        const button = document.createElement('button');
        button.className = 'project-link details-button';
        localeUpdates.push(() => {
            button.textContent = t('Project details', 'Voir les détails');
            button.setAttribute('aria-label', t('View details for ', 'Voir les détails du projet ') + card.querySelector('h3').textContent);
        });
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
    previous.onclick = () => move(index - 1);
    controls.append(previous);
    const dots = slides.map((slide, position) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot';
        localeUpdates.push(() => dot.setAttribute('aria-label', t('Show ', 'Afficher ') + slide.querySelector('h3').textContent));
        dot.setAttribute('aria-pressed', String(position === 0));
        dot.onclick = () => move(position);
        controls.append(dot);
        return dot;
    });
    const next = document.createElement('button');
    next.textContent = '›';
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
        localeUpdates.push(() => marker.setAttribute('aria-label', position === 0 ? t('In progress','En cours') : t('Completed','Terminé')));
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
    top.onclick = () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    document.body.append(top);
    const legal = document.createElement('div');
    legal.className = 'legal-bar';
    const copyright = document.createElement('span');
    legal.append(copyright);
    localeUpdates.push(() => {
        dialog.querySelector('.drawer-close').setAttribute('aria-label', t('Close', 'Fermer'));
        top.setAttribute('aria-label', t('Back to top', 'Haut de page'));
        previous.setAttribute('aria-label', t('Previous certification', 'Certificat précédent'));
        next.setAttribute('aria-label', t('Next certification', 'Certificat suivant'));
        copyright.textContent = '© ' + new Date().getFullYear() + ' Issa Bengassem. ' + t('All rights reserved.', 'Tous droits réservés.');
    });
    const notices = [
        [['Terms', 'Conditions'], ['This portfolio presents my work and experience. Contact me to discuss permission to reuse portfolio materials.',
            'Ce portfolio présente mes projets et mon parcours. Contactez-moi pour toute demande de réutilisation.']],
        [['Privacy', 'Confidentialité'], ['The contact form uses EmailJS to deliver your message. External sites apply their own privacy policies.',
            'Le formulaire utilise EmailJS pour transmettre votre message. Les sites externes appliquent leurs propres politiques de confidentialité.']],
        [['Cookie notice', 'Cookies'], ['This site stores your theme and language preferences locally. Linked sites may use cookies.',
            'Ce site enregistre vos préférences de thème et de langue dans votre navigateur. Les sites externes peuvent utiliser des cookies.']]
    ];
    notices.forEach(([title, message]) => {
        const button = document.createElement('button');
        localeUpdates.push(() => { button.textContent = t(...title); });
        button.onclick = () => open('<h2>' + t(...title) + '</h2><p>' + t(...message) + '</p>', button);
        legal.append(button);
    });
    syncLanguage();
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
