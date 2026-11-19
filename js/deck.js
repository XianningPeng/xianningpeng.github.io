const deck = document.querySelector('.deck');
const navigation = document.querySelector('.deck-nav');
const tabs = [...navigation.querySelectorAll('a')];
const cards = tabs.map(tab => document.querySelector(tab.hash));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let activeIndex = -1;
let animations = [];
let swipeStart;

function drawCard(index, animate = true) {
    if (index === activeIndex) return;

    const previous = cards[activeIndex];
    const next = cards[index];
    const oldHeight = deck.getBoundingClientRect().height;
    const direction = Math.sign(index - activeIndex);

    animations.forEach(animation => animation.cancel());
    animations = [];
    deck.classList.remove('is-drawing');
    activeIndex = index;

    if (previous?.contains(document.activeElement)) {
        tabs[index].focus({ preventScroll: true });
    }

    tabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === index;
        tab.setAttribute('aria-selected', selected);
        tab.tabIndex = selected ? 0 : -1;
        cards[tabIndex].hidden = !selected;
        cards[tabIndex].inert = !selected;
    });

    if (!animate || !previous || reducedMotion.matches || !next.animate) return;

    const newHeight = deck.getBoundingClientRect().height;
    deck.classList.add('is-drawing');
    previous.hidden = false;

    const departure = previous.animate([
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translate(${-direction * 5}%, 12px) rotate(${-direction * 2}deg) scale(0.98)` },
    ], { duration: 260, easing: 'ease-out' });

    const draw = next.animate([
        { opacity: 0, transform: `translate(${direction * 7}%, -18px) rotate(${direction * 3}deg) scale(0.98)` },
        { opacity: 1, transform: 'none' },
    ], { duration: 440, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    const resize = deck.animate([
        { height: `${oldHeight}px` },
        { height: `${newHeight}px` },
    ], { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    departure.onfinish = () => { previous.hidden = true; };
    draw.onfinish = () => {
        deck.classList.remove('is-drawing');
        animations = [];
    };
    animations = [departure, draw, resize];
}

function selectCard(index) {
    if (index === activeIndex) return;
    window.history.pushState(null, '', tabs[index].hash);
    drawCard(index);
}

function indexFromHash() {
    const index = tabs.findIndex(tab => tab.hash === window.location.hash);
    return Math.max(0, index);
}

navigation.setAttribute('role', 'tablist');
deck.classList.add('is-stacked');

tabs.forEach((tab, index) => {
    const card = cards[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', card.id);
    card.setAttribute('role', 'tabpanel');
    card.setAttribute('aria-labelledby', tab.id);
    card.tabIndex = 0;

    tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        selectCard(index);
    });

    tab.addEventListener('keydown', event => {
        let target;
        switch (event.key) {
            case 'ArrowLeft': target = (index - 1 + tabs.length) % tabs.length; break;
            case 'ArrowRight': target = (index + 1) % tabs.length; break;
            case 'Home': target = 0; break;
            case 'End': target = tabs.length - 1; break;
            case ' ': target = index; break;
            default: return;
        }
        event.preventDefault();
        tabs[target].focus();
        selectCard(target);
    });
});

deck.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('a')) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

deck.addEventListener('pointercancel', event => {
    if (swipeStart?.id === event.pointerId) swipeStart = undefined;
});

deck.addEventListener('pointerup', event => {
    if (swipeStart?.id !== event.pointerId) return;
    const horizontal = event.clientX - swipeStart.x;
    const vertical = event.clientY - swipeStart.y;
    swipeStart = undefined;

    if (Math.abs(horizontal) < 48 || Math.abs(horizontal) < Math.abs(vertical) * 1.5) return;
    const index = (activeIndex - Math.sign(horizontal) + tabs.length) % tabs.length;
    selectCard(index);
});

window.addEventListener('popstate', () => drawCard(indexFromHash()));
window.addEventListener('hashchange', () => drawCard(indexFromHash()));
drawCard(indexFromHash(), false);
