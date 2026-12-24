// Helena Bergman, portfolio. No libraries. Every page loads this file,
// so each part first checks that the elements it needs are on the page.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

/* ---------- Header: hides going down, returns going up ---------- */
const header = $('.top');
const menu = $('#menu');
const toggle = $('#menuToggle');
let lastY = scrollY;

function setMenu(open) {
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    $$('main, footer').forEach(el => { el.inert = open; });
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
});
matchMedia('(min-width: 861px)').addEventListener('change', () => setMenu(false));

/* Line under the section you are reading */
const mark = $('.menu-mark');
const navLinks = $$('#menu a[href^="#"]');
function markSection(id) {
    navLinks.forEach(a => {
        const on = a.hash === '#' + id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    const link = navLinks.find(a => a.classList.contains('on'));
    if (mark) mark.style.transform = link
        ? `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / 100})`
        : 'scaleX(0)';
}
if (navLinks.length) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
        if (e.isIntersecting) markSection(e.target.id);
    }), { rootMargin: '-45% 0px -50%' });
    $$('main > section[id]').forEach(s => seen.observe(s));
}

/* ---------- Scroll: arches open, a few things drift ---------- */
const arches = calm ? [] : $$('.clip[data-open]');
const drift = calm ? [] : $$('[data-drift]');
let ticking = false;
function onScroll() {
    ticking = false;
    const y = scrollY, h = innerHeight;
    header.classList.toggle('scrolled', y > 8);
    if (Math.abs(y - lastY) > 6) {
        header.classList.toggle('away', y > lastY && y > 240);
        lastY = y;
    }
    arches.forEach(el => {
        const top = el.parentElement.getBoundingClientRect().top;
        el.style.setProperty('--p', clamp((h * 1.02 - top) / (h * .52), 0, 1).toFixed(3));
    });
    drift.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > h + 200) return;
        el.style.setProperty('--s', clamp((h / 2 - r.top - r.height / 2) / h, -1, 1).toFixed(3));
    });
}
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
onScroll();

/* Headings rise once when they arrive */
const rise = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); }
}), { threshold: .15 });
$$('.mask').forEach(el => rise.observe(el));

/* ---------- Hero: one portrait, three views ---------- */
const studio = $('.studio');
if (studio) {
    const stage = $('.studio-stage', studio);
    const handle = $('.studio-handle', studio);
    const tabs = $$('.studio-tabs button', studio);
    let w = 0, h = 0, share = 50, touched = false, dragging = false;                    // share: corner radius as % of the width

    const draw = () => {
        const r = Math.round(w * share / 100);
        studio.style.setProperty('--rx', r);
        handle.style.left = r + 'px';
        handle.setAttribute('aria-valuenow', Math.round(share));
        handle.setAttribute('aria-valuetext', `${r} pixels`);
        const set = (s, a) => $$(s, studio).forEach((el, i) => Object.entries(a(i)).forEach(([k, v]) => el.setAttribute(k, v)));
        set('.g-circle', i => ({ cx: i ? w - r : r, cy: r, r }));
        set('.g-line', () => ({ d: `M0 ${r}H${w}M${w / 2} 0V${h}` }));
        set('.o', () => ({ d: `M0 ${h}V${r}A${r} ${r} 0 0 1 ${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h}Z` }));
        set('.n', i => ({ cx: i ? w : 0, cy: r, r: 4 }));
        $('.studio-dim', studio).textContent = `${w} × ${h}`;
        $('[data-w]', studio).textContent = w;
        $('[data-h]', studio).textContent = h;
        $$('[data-r]', studio).forEach(el => { el.textContent = r; });
    };
    const view = name => {
        studio.dataset.view = name;
        tabs.forEach(b => b.setAttribute('aria-pressed', b.value === name));
        handle.tabIndex = name === 'design' ? 0 : -1;
    };
    // pointing at a word in the headline shows that view
    if (finePointer) $$('h1 [data-show]').forEach(el => el.addEventListener('pointerenter', () => {
        if (timers.length) return;                   // let the intro finish
        view(el.dataset.show);
    }));
    if (finePointer) $('.hero h1').addEventListener('pointerleave', () => { if (!timers.length) view('result'); });
    new ResizeObserver(([e]) => {
        w = Math.round(e.contentRect.width); h = Math.round(e.contentRect.height); draw();
    }).observe(stage);

    // The arch is drawn, written, then finished: once per visit
    let timers = [], frame = 0, stopIntro = () => {};
    const stop = () => { stopIntro(); timers.forEach(clearTimeout); cancelAnimationFrame(frame); timers = []; };
    tabs.forEach(b => b.addEventListener('click', () => { stop(); if (!touched) share = 50; draw(); view(b.value); }));

    
    const move = x => { touched = true; share = clamp((x - stage.getBoundingClientRect().left) / w * 100, 2, 50); draw(); };
    handle.addEventListener('pointerdown', e => { stop(); dragging = true; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointermove', e => { if (dragging) move(e.clientX); });
    ['pointerup', 'pointercancel'].forEach(t => handle.addEventListener(t, () => { dragging = false; }));
    handle.addEventListener('keydown', e => {
        const d = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key];
        if (d) { e.preventDefault(); stop(); touched = true; share = clamp(share + d, 2, 50); draw(); }
    });

    let played = true;
    try { played = sessionStorage.getItem('hb-intro'); sessionStorage.setItem('hb-intro', '1'); } catch { /* storage blocked: skip the intro */ }
    if (played || calm) view('result');
    else {
        view('design'); share = 2;
        const start = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            start.disconnect();
            const t0 = performance.now() + 350;
            const grow = t => {
                const k = clamp((t - t0) / 1100, 0, 1);
                share = 2 + 48 * (1 - Math.pow(1 - k, 3)); draw();
                if (k < 1) frame = requestAnimationFrame(grow);
            };
            frame = requestAnimationFrame(grow);
            timers = [setTimeout(() => view('code'), 1750), setTimeout(() => { view('result'); timers = []; }, 3100)];
        }, { threshold: .35 });
        start.observe(stage);
        stopIntro = () => start.disconnect();
    }
}

/* ---------- Buttons lean slightly toward the pointer ---------- */
if (finePointer && !calm) $$('.btn[data-magnet]').forEach(b => {
    b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
});

/* ---------- Image travels to the case study page ---------- */
$$('a[data-case]').forEach(a => a.addEventListener('click', () => {
    const img = $('.clip', a.closest('.pj'));
    if (img) img.style.viewTransitionName = 'shot';
}));
addEventListener('pageshow', e => {
    if (e.persisted) $$('.clip').forEach(el => { el.style.viewTransitionName = ''; });
});

/* ---------- Gallery. Links with data-gallery open here; without JavaScript they open the image ---------- */
const galleryLinks = $$('a[data-gallery]');
if (galleryLinks.length) {
    const box = make(`<dialog aria-label="Image gallery">
        <button class="btn close" type="button">Close</button><img alt=""><p aria-live="polite"></p>
        <div class="nav"><button class="btn" type="button">Previous</button><button class="btn" type="button">Next</button></div></dialog>`);
    document.body.append(box);
    const [close, prev, next] = $$('button', box);
    let list = [], i = 0;
    const show = d => {
        i = (i + d + list.length) % list.length;
        const a = list[i];
        $('img', box).src = a.href;
        $('img', box).alt = $('img', a)?.alt || a.dataset.caption;
        $('p', box).textContent = `${a.dataset.caption} (${i + 1} of ${list.length})`;
    };
    const open = (name, at = 0) => {
        list = galleryLinks.filter(a => a.dataset.gallery === name);
        i = at; show(0); box.showModal();
        document.documentElement.style.overflow = 'hidden';
    };
    galleryLinks.forEach(a => a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        open(a.dataset.gallery, galleryLinks.filter(b => b.dataset.gallery === a.dataset.gallery).indexOf(a));
    }));
    prev.addEventListener('click', () => show(-1));
    next.addEventListener('click', () => show(1));
    close.addEventListener('click', () => box.close());
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') show(1);
        if (e.key === 'ArrowLeft') show(-1);
    });
    box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
}

/* ---------- Demo video. YouTube loads only when it is opened ---------- */
$$('a[data-video]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const box = make(`<dialog aria-label="Demo video">
        <button class="btn close" type="button">Close</button>
        <iframe title="Lokal Kompas demo video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
            src="https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0"></iframe>
        <p><a href="${a.href}" target="_blank" rel="noopener">Open on YouTube</a></p></dialog>`);
    document.body.append(box);
    box.showModal();
    document.documentElement.style.overflow = 'hidden';
    $('.close', box).addEventListener('click', () => box.close());
    box.addEventListener('click', ev => { if (ev.target === box) box.close(); });
    box.addEventListener('close', () => { box.remove(); document.documentElement.style.overflow = ''; a.focus(); });
}));

/* ---------- Copy the email address ---------- */
const copy = $('#copyMail');
if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText('helenabergman9@gmail.com'); copy.textContent = 'Address copied'; }
        catch { copy.textContent = 'Select the address to copy it'; }
        setTimeout(() => { copy.textContent = 'Copy address'; }, 2400);
    });
}

const year = $('#year');
if (year) year.textContent = new Date().getFullYear();
