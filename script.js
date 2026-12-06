// Header border after scrolling
const header = document.getElementById('top');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const menu = document.getElementById('menu');
const menuToggle = document.getElementById('menuToggle');
menuToggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open);
    menuToggle.textContent = open ? 'Close' : 'Menu';
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = 'Menu';
}));

// Galleries
const galleries = {
    posters: [
        { src: 'posteri/kafic.png',   caption: 'Zlatna Zrna, café opening' },
        { src: 'posteri/maraton.png', caption: 'Beograd Maraton 2026' },
        { src: 'posteri/estrada.png', caption: 'Nataša Bekvalac, Splav Poseidon' },
        { src: 'posteri/Oil.jpg',     caption: 'Natural face oil campaign' },
    ],
    dogwalk: [
        { src: 'img/dogwalk-home.jpg',     caption: 'DogWalk: home page' },
        { src: 'img/dogwalk-profile.jpg',  caption: 'DogWalk: walker profile with ratings' },
        { src: 'img/dogwalk-register.jpg', caption: 'DogWalk: registration for owners and walkers' },
        { src: 'img/dogwalk-admin.jpg',    caption: 'DogWalk: admin panel for approving walkers' },
    ],
};

const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbCount = document.getElementById('lbCount');
const lbClose = document.getElementById('lbClose');
let current = { name: null, index: 0 };
let lastFocus = null;

function show() {
    const list = galleries[current.name];
    const item = list[current.index];
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    lbCaption.textContent = item.caption;
    lbCount.textContent = `${current.index + 1} / ${list.length}`;
}
function openGallery(name, index = 0) {
    lastFocus = document.activeElement;
    current = { name, index };
    show();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
}
function closeGallery() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
}
function step(d) {
    const n = galleries[current.name].length;
    current.index = (current.index + d + n) % n;
    show();
}

document.querySelectorAll('[data-gallery]').forEach(el => {
    el.addEventListener('click', () => openGallery(el.dataset.gallery, Number(el.dataset.index || 0)));
});
lbClose.addEventListener('click', closeGallery);
document.getElementById('lbPrev').addEventListener('click', () => step(-1));
document.getElementById('lbNext').addEventListener('click', () => step(1));
lb.addEventListener('click', e => { if (e.target === lb) closeGallery(); });
document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeGallery();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Tab') {               // keep focus inside the dialog
        const f = [...lb.querySelectorAll('button')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
});

// Demo video (YouTube, privacy-enhanced embed). The iframe is loaded only when opened
// and emptied on close, so the video stops.
const videoBox = document.getElementById('videoBox');
const videoFrame = document.getElementById('videoFrame');
const videoClose = document.getElementById('videoClose');
let videoLastFocus = null;
function openVideo(id) {
    videoLastFocus = document.activeElement;
    videoFrame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    videoBox.hidden = false;
    document.body.style.overflow = 'hidden';
    videoClose.focus();
}
function closeVideo() {
    videoFrame.src = 'about:blank';
    videoBox.hidden = true;
    document.body.style.overflow = '';
    if (videoLastFocus) videoLastFocus.focus();
}
document.querySelectorAll('[data-video]').forEach(el =>
    el.addEventListener('click', () => openVideo(el.dataset.video)));
videoClose.addEventListener('click', closeVideo);
videoBox.addEventListener('click', e => { if (e.target === videoBox) closeVideo(); });
document.addEventListener('keydown', e => { if (!videoBox.hidden && e.key === 'Escape') closeVideo(); });

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();
