'use strict';
/* All calculator selections stay in memory. No forms or tracking endpoints. */
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (location.protocol === 'file:') {
  document.querySelectorAll('a[data-demo], a[data-route]').forEach(link => link.href += 'index.html');
}

const nav = $('nav');
const menu = $('menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('opened', open);
  if (open) nav.querySelector('a').focus({preventScroll:true});
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('opened')));
document.addEventListener('click', event => { if (!menu.contains(event.target)) toggleMenu(false); });
document.addEventListener('focusin', event => { if (!event.target.closest('.mast')) toggleMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('opened')) {
    toggleMenu(false);
    menu.focus();
  }
});

// The tape follows scrolling rather than moving while someone is reading.
const ribbons = [$('tpTop'), $('tpBot')];
const tape = 'WEB DESIGN    ✳    CUSTOM ESTIMATORS    ✳    PREVIEW BEFORE YOU PAY    ✳    ';
ribbons.forEach(path => path.textContent = tape.repeat(6));
let requested = false;
function drift() {
  requested = false;
  if (reduced.matches) return;
  ribbons.forEach((p, i) => {
    const y = p.closest('svg').getBoundingClientRect().top;
    if (y >= -150 && y <= innerHeight + 100) p.setAttribute('startOffset', -155 + (i ? -1 : 1) * Math.min(1, y / innerHeight) * 120);
  });
}
addEventListener('scroll', () => {
  if (!requested && !reduced.matches) { requested = true; requestAnimationFrame(drift); }
}, {passive:true});
drift();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -30px'});
  document.querySelectorAll('section:not(.hero)').forEach(node => observer.observe(node));
}

// Preserve a native touch scroller, plus buttons and keyboard navigation.
const track = $('showcaseTrack');
const cards = [...track.querySelectorAll('.case')];
const wide = matchMedia('(min-width:921px)');
const marks = [...document.querySelectorAll('.index button')];
let current = 0;
let moveTimer;
const ordinal = n => String(n).padStart(2, '0');
function mark(index) {
  current = wide.matches ? index - index % 2 : index;
  const first = ordinal(current + 1);
  const range = wide.matches ? first + '–' + ordinal(current + 2) : first;
  $('count').textContent = range + ' / ' + ordinal(cards.length);
  marks.forEach((node, i) => {
    const shown = cards.slice(i, i + (wide.matches ? 2 : 1));
    node.setAttribute('aria-label', 'Show ' + shown.map(card => card.querySelector('h3').textContent).join(', '));
    node.setAttribute('aria-current', String(i === current));
  });
}
function go(index) {
  mark((index + cards.length) % cards.length);
  track.scrollTo({left: cards[current].offsetLeft - cards[0].offsetLeft, behavior:reduced.matches ? 'instant' : 'smooth'});
  clearTimeout(moveTimer);
  moveTimer = setTimeout(() => { moveTimer = null; }, 850);
}
wide.addEventListener('change', () => go(current));
mark(0);
$('slidePrev').onclick = () => go(current - (wide.matches ? 2 : 1));
$('slideNext').onclick = () => go(current + (wide.matches ? 2 : 1));
marks.forEach((node, i) => node.onclick = () => go(i));
track.addEventListener('keydown', event => {
  if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  go(current + (event.key === 'ArrowRight' ? 1 : -1) * (wide.matches ? 2 : 1));
});
track.addEventListener('scroll', () => {
  if (moveTimer) return;
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  const index = Math.round(track.scrollLeft / step);
  const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 3;
  const next = end ? cards.length - 1 : Math.max(0, index);
  if (current !== next) mark(next);
}, {passive:true});

const TRADES = {
  detailing: {
    l1: 'Vehicle class',
    l2: 'Protection package',
    o1: [
      { label: 'Coupe / Sedan', mult: 1.0 },
      { label: 'SUV / Crossover', mult: 1.22 },
      { label: 'Truck / Exotic', mult: 1.38 }
    ],
    o2: [
      { label: 'Ceramic Coating (5-Yr)', low: 950, high: 1450, time: '1–2 days in shop' },
      { label: 'Full Front PPF', low: 1900, high: 2550, time: '2 days in shop' },
      { label: 'PPF + Ceramic Bundle', low: 2950, high: 4200, time: '3 days in shop' }
    ]
  },
  epoxy: {
    l1: 'Garage or slab area',
    l2: 'Coating system',
    o1: [
      { label: '2-Car Garage (~440 sq ft)', mult: 1.0 },
      { label: '3-Car Garage (~660 sq ft)', mult: 1.45 },
      { label: 'Shop / Commercial (900+ sq ft)', mult: 1.95 }
    ],
    o2: [
      { label: 'Full-Broadcast Polyaspartic', low: 2650, high: 3400, time: '1-day installation' },
      { label: 'Designer Metallic Epoxy', low: 3600, high: 4900, time: '2–3 day installation' },
      { label: 'Patio / Driveway Coating', low: 2100, high: 2950, time: '1-day installation' }
    ]
  },
  decks: {
    l1: 'Project footprint',
    l2: 'Outdoor scope',
    o1: [
      { label: 'Standard (250–400 sq ft)', mult: 1.0 },
      { label: 'Large Entertaining (450–650 sq ft)', mult: 1.5 },
      { label: 'Multi-Level / Full Backyard', mult: 2.1 }
    ],
    o2: [
      { label: 'Composite Decking', low: 12500, high: 17500, time: '5–7 day build' },
      { label: 'Paver Patio + Firepit', low: 11000, high: 16200, time: '4–6 day build' },
      { label: 'Pool Plaster & Tile Remodel', low: 10500, high: 15800, time: '5–8 day build' }
    ]
  },
  hospitality: {
    l1: 'Guest count',
    l2: 'Catering / Event experience',
    o1: [
      { label: '30–60 Guests', mult: 1.0 },
      { label: '60–120 Guests', mult: 1.75 },
      { label: '120–250 Guests', mult: 2.9 }
    ],
    o2: [
      { label: 'Mobile Espresso & Pastry Bar', low: 950, high: 1450, time: '2-hour full barista service' },
      { label: 'Private Dining Buyout', low: 3200, high: 4800, time: 'Evening event + curated menu' },
      { label: 'Corporate Coffee Subscription', low: 650, high: 1100, time: 'Weekly roasted bean delivery' }
    ]
  }
};

const tabs = [...document.querySelectorAll('[data-trade]')];
const choices = [$('grp1'), $('grp2')];
let trade;
let selection = [0, 1];
const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const format = n => dollars.format(Math.round(n / 25) * 25);
function update() {
  const a = TRADES[trade].o1[selection[0]];
  const b = TRADES[trade].o2[selection[1]];
  choices.forEach((group, i) => [...group.children].forEach((el, j) => {
    el.setAttribute('aria-pressed', String(selection[i] === j));
    el.classList.toggle('is-active', selection[i] === j);
  }));
  const visit = trade === 'decks';
  $('kind').textContent = visit ? 'Next step' : 'Ballpark range';
  $('outPrice').textContent = visit ? 'Site consultation' : format(b.low * a.mult) + ' – ' + format(b.high * a.mult);
  $('outSel').textContent = a.label + ' + ' + b.label;
  $('outTurn').textContent = visit ? 'Confirm access, measurements and finish options on site before quoting.' : b.time;
  $('simBtn').setAttribute('aria-expanded','false');
  $('simAlert').hidden = true;
}
function setTrade(key) {
  trade = key;
  selection = [0, key === 'detailing' ? 1 : 0];
  const t = TRADES[key];
  tabs.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.trade === key));
    btn.classList.toggle('is-active', btn.dataset.trade === key);
  });
  $('lbl1').textContent = t.l1;
  $('lbl2').textContent = t.l2;
  choices.forEach((group, i) => {
    group.replaceChildren(...[t.o1, t.o2][i].map((option, j) => {
      const button = document.createElement('button');
      button.className = 'chip';
      button.type = 'button';
      button.textContent = option.label;
      button.onclick = () => { selection[i] = j; update(); };
      return button;
    }));
  });
  update();
}
tabs.forEach(btn => btn.onclick = () => setTrade(btn.dataset.trade));
setTrade('detailing');
$('simBtn').onclick = () => {
  const expand = $('simAlert').hidden;
  $('simText').textContent = $('outSel').textContent + '. ' + $('outPrice').textContent + '. ' + $('outTurn').textContent;
  $('simBtn').setAttribute('aria-expanded', String(expand));
  $('simAlert').hidden = !expand;
  if (expand) $('simAlert').scrollIntoView({block:'nearest',behavior:reduced.matches ? 'instant' : 'smooth'});
};

let copyTimer;
$('copyMailBtn').onclick = async () => {
  const status = $('copyOk');
  try {
    await navigator.clipboard.writeText('alex@northcraftsites.com');
    status.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.email'));
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    status.textContent = 'Select Copy to finish.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => status.textContent = '', 3200);
};
