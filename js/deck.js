const links = [...document.querySelectorAll('.deck-nav a')];
const sections = links.map(link => document.querySelector(link.hash));

function highlightSection() {
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const current = atBottom ? sections.length - 1 :
        sections.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight / 4);

    links.forEach((link, index) => {
        if (index === Math.max(0, current)) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', highlightSection);
window.addEventListener('resize', highlightSection);
document.addEventListener('toggle', highlightSection, true);
highlightSection();
