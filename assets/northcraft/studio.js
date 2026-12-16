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
      { label: 'Ceramic Coating (5-Yr)', ranges: [[850, 1250], [1050, 1450], [1200, 1750]], days: ['1 to 2', '2 to 3', '2 to 4'] },
      { label: 'Full Front PPF', ranges: [[1850, 2400], [2150, 2750], [2400, 3300]], days: ['2 to 3', '2 to 4', '3 to 4'] },
      { label: 'PPF + Ceramic Bundle', low: 2950, high: 4200, time: '3 days in shop' }
    ]
  },
  epoxy: {
    l1: 'Garage or slab area',
    l2: 'Coating system',
    o1: [
      { label: '2-Car Garage (~440 sq ft)' },
      { label: '3-Car Garage (~660 sq ft)' },
      { label: 'Shop / Commercial (900+ sq ft)' }
    ],
    o2: [
      { label: 'Full-Broadcast Polyaspartic' },
      { label: 'Designer Metallic Epoxy' },
      { label: 'Patio / Driveway Coating' }
    ]
  },
  decks: {
    l1: 'Project footprint',
    l2: 'Outdoor scope',
    o1: [
      { label: 'Standard (250–400 sq ft)' },
      { label: 'Large Entertaining (450–650 sq ft)' },
      { label: 'Multi-Level / Full Backyard' }
    ],
    o2: [
      { label: 'Composite Decking' },
      { label: 'Paver Patio + Firepit' },
      { label: 'Pool Plaster & Tile Remodel' }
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
  const visit = trade === 'decks' || trade === 'epoxy';
  $('kind').textContent = visit ? 'Next step' : 'Ballpark range';
  $('outSel').textContent = a.label + ' + ' + b.label;
  if (visit) {
    $('outPrice').textContent = 'Site consultation';
    $('outTurn').textContent = trade === 'epoxy'
      ? 'Check the slab for moisture, cracks and old coatings on site before quoting.'
      : 'Confirm access, measurements and finish options on site before quoting.';
  } else {
    const range = b.ranges ? b.ranges[selection[0]] : [b.low * a.mult, b.high * a.mult];
    $('outPrice').textContent = range.map(format).join(' to ');
    $('outTurn').textContent = b.days ? b.days[selection[0]] + ' days in the shop' : b.time;
  }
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

// The preview never sends custom text, care questions or contact details.
// A configured production endpoint can answer only a selected preset.
const AI_PLAYBOOK = {
  detailing: {
    guard: 'Only approved price ranges',
    modeTag: 'Shop estimate',
    presets: [
      {
        q: 'What would full front PPF cost for my 2025 Macan?',
        reply: 'For an SUV like your Macan, full front film runs $2,150 to $2,750. That covers the hood, bumper, fenders and mirrors. Plan on 2 to 4 days in the shop.',
        next: 'Is there any old film to remove?',
        summary: '2025 Macan, full front film. Check for old film and confirm prep before quoting.',
        priority: 'Paint protection'
      },
      {
        q: 'Can I drop off my truck Sunday night for a coating?',
        reply: 'We need to check the bay schedule and the after-hours drop-off options before you bring it in.',
        next: 'What model is your truck, and which Sunday works for you?',
        summary: 'Truck coating. Confirm the date and key drop before offering a slot.',
        priority: 'Schedule check'
      },
      {
        q: 'Does ceramic coating stop rock chips on the highway?',
        reply: 'A coating makes washing easier, but it won\u2019t cushion a rock hit. For highway driving, consider film on the bumper and hood.',
        next: 'What do you drive, and where are you seeing chips?',
        summary: 'Compare film and ceramic coating. Ask which panels need protection.',
        priority: 'Product question'
      }
    ]
  },
  epoxy: {
    guard: 'Inspect the slab before quoting',
    modeTag: 'Site visit',
    presets: [
      {
        q: 'Can you price a three-car garage by email?',
        reply: 'A site visit lets us check for moisture, cracks and old sealers. Those details affect prep work, so we check the slab before we quote.',
        next: 'What town are you in, and would a morning or afternoon visit work better?',
        summary: 'Three-car garage. Arrange a slab check before preparing a quote.',
        priority: 'Site visit'
      },
      {
        q: 'How soon can I park on a new polyaspartic floor?',
        reply: 'Cure time depends on the coating and conditions in the garage. We\u2019ll confirm when it\u2019s safe to park before you move the cars back in.',
        next: 'Is this a new project or a floor we just finished?',
        summary: 'Customer needs a parking timeline. Check the coating and installation date.',
        priority: 'Follow-up'
      },
      {
        q: 'Can you coat a floor with salt damage and a long crack?',
        reply: 'Pitting and cracks can call for different repair work. We\u2019d want to see the slab before recommending a coating.',
        next: 'Have you noticed the crack getting wider?',
        summary: 'Salt damage and a long crack. Inspect the slab before discussing finishes.',
        priority: 'Slab condition'
      }
    ]
  },
  pools: {
    guard: 'Check the property before quoting',
    modeTag: 'Site visit',
    presets: [
      {
        q: 'What would a deck and covered patio cost in Austin?',
        reply: 'The slope, footing locations and access for equipment all affect the build. We start with a site visit before putting a quote together.',
        next: 'Which neighborhood are you in, and when would you like to use the new space?',
        summary: 'Austin deck and patio. Check access, slope and the target season.',
        priority: 'Site visit'
      },
      {
        q: 'Can you help with the HOA forms for a new deck?',
        reply: 'The paperwork depends on your neighborhood and the design. We can review the HOA requirements with you before finalizing the layout.',
        next: 'Which subdivision is the deck in?',
        summary: 'New deck. Check local requirements and who will handle the paperwork.',
        priority: 'Planning'
      },
      {
        q: 'Could you remodel our pool before summer?',
        reply: 'We\u2019ll need to look at the existing pool and check the crew calendar before confirming a finish date.',
        next: 'Are you replacing the tile, resurfacing the pool or changing the layout?',
        summary: 'Summer deadline. Confirm the work involved and check the crew calendar.',
        priority: 'Timing'
      }
    ]
  },
  care: {
    guard: 'Sample questions only. No personal details.',
    modeTag: 'Private callback',
    presets: [
      {
        q: 'Could someone help my dad with meals next week?',
        reply: 'A coordinator can check morning availability with you privately. Please keep personal and medical details out of this form.',
        next: 'Would a morning or afternoon callback work better?',
        summary: 'Home care inquiry for next week. Arrange a private conversation.',
        priority: 'Callback'
      },
      {
        q: 'Is there a weekly minimum for home visits?',
        reply: 'A coordinator can go over visit lengths and weekly minimums with you before you choose a schedule.',
        next: 'When would be a good time to talk privately?',
        summary: 'Question about visit minimums. Review available schedules privately.',
        priority: 'Scheduling'
      },
      {
        q: 'How does a first visit to your med spa work?',
        reply: 'Our front desk can explain the first visit and check appointment times. Please save health questions for a private consultation.',
        next: 'Would you prefer a morning or afternoon callback?',
        summary: 'First visit. Ask the front desk to follow up privately.',
        priority: 'Front desk'
      }
    ]
  }
};

const aiPills = [...document.querySelectorAll('[data-ai-trade]')];
const aiPresetsBox = $('aiPresets');
const aiInput = $('aiInput');
let aiTrade = 'detailing';
let activeRequest;
const localNote = 'Sample reply. No customer is contacted.';

function buildLocalAiReply(trade, question) {
  const examples = AI_PLAYBOOK[trade].presets;
  const q = question.toLowerCase();
  const asksPrice = /price|pricing|cost|how much|quote|rate|estimate|\$|budget|cheap/.test(q);
  if (trade === 'care') return examples[0];
  if (trade === 'detailing') {
    if (/rock|chip|gravel/.test(q) && !asksPrice) return examples[2];
    if (asksPrice || /ppf|ceramic|film/.test(q)) {
      const vehicle = /suv|crossover|macan/.test(q) ? 1 : /truck|exotic/.test(q) ? 2 : /sedan|coupe/.test(q) ? 0 : null;
      const service = /ppf|film/.test(q) ? 1 : /ceramic|coating/.test(q) ? 0 : null;
      if (service === null) return {
        reply: 'A coating and paint protection film cover different needs. We check the vehicle and the finish before confirming a price.',
        next: 'What do you drive, and are you considering film or a coating?',
        summary: 'Pricing question. Confirm the vehicle and package before quoting.',
        priority: 'Shop estimate'
      };
      const pack = TRADES.detailing.o2[service];
      const range = vehicle === null
        ? [pack.ranges[0][0], pack.ranges[2][1]] : pack.ranges[vehicle];
      const name = service ? 'Full front film' : 'Five-year ceramic coating';
      return {
        reply: name + ' runs ' + range.map(format).join(' to ') + '. The final price depends on the vehicle and the prep work.',
        next: 'What year and model do you drive?',
        summary: name + '. Confirm the vehicle and inspect the finish.',
        priority: 'Shop estimate'
      };
    }
  } else if (trade === 'epoxy') {
    if (asksPrice) return {...examples[0], summary: 'Garage coating. Inspect the slab before preparing a quote.'};
    if (/park|cure|drive on/.test(q)) return examples[1];
    if (/crack|pitting|salt/.test(q)) return examples[2];
  } else {
    if (asksPrice) return {...examples[0], summary: 'Outdoor project. Check access and scope before quoting.'};
    if (/hoa|permit/.test(q)) return examples[1];
    if (/pool/.test(q)) return examples[2];
  }
  const scheduling = /available|week|day|hours|soon|schedule|start/.test(q);
  return {
    reply: scheduling ? 'We\u2019ll need to confirm the scope and check our calendar before offering a date.'
      : 'Thanks for asking. We\u2019ll have the team check the details before recommending a next step.',
    next: scheduling ? 'What work do you have in mind, and which dates would work for you?'
      : 'Could you share a little more about the work you\u2019re planning?',
    summary: scheduling ? 'Check the schedule before offering a time.' : 'Review the question and confirm the scope.',
    priority: scheduling ? 'Scheduling' : 'Team review'
  };
}

function cancelPreview() {
  activeRequest?.abort();
  activeRequest = null;
}
function renderAiCards(item, note, reveal = false) {
  const cfg = AI_PLAYBOOK[aiTrade];
  $('aiGuardBadge').textContent = cfg.guard;
  $('aiModeTag').textContent = cfg.modeTag;
  $('aiCustomerReply').textContent = item.reply;
  $('aiNextStep').textContent = item.next;
  $('aiOwnerSummary').textContent = item.summary;
  $('aiPriority').textContent = item.priority;
  $('aiStatus').textContent = note;
  if (reveal) {
    const results = $('aiResults');
    if (results.getBoundingClientRect().bottom > innerHeight) {
      results.scrollIntoView({block:'nearest', behavior:reduced.matches ? 'instant' : 'smooth'});
    }
  }
}
function validPreview(data, trade) {
  const fields = ['reply', 'next', 'summary', 'priority'];
  if (!fields.every(key => typeof data?.[key] === 'string' && data[key].trim() && data[key].length <= 600)) return false;
  const text = fields.map(key => data[key]).join(' ');
  if (/[\u2014\u0400-\u04ff]|https?:\/\//i.test(text)) return false;
  if (trade !== 'detailing') return !/[$\u00a3\u20ac]|\b(?:usd|dollars?|cents?|bucks?)\b|\d{3}/i.test(text);
  return true;
}
async function previewPreset(index) {
  cancelPreview();
  const trade = aiTrade;
  const item = AI_PLAYBOOK[trade].presets[index];
  aiInput.value = '';
  aiInput.removeAttribute('aria-invalid');
  [...aiPresetsBox.children].forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
  renderAiCards(item, localNote, true);
  const endpoint = window.NORTHCRAFT_AI_ENDPOINT;
  if (trade === 'care' || location.origin !== 'https://northcraftsites.com' ||
    typeof endpoint !== 'string' || !/^https:\/\/[a-z0-9.-]+\/?$/i.test(endpoint)) return;
  const controller = new AbortController();
  activeRequest = controller;
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(endpoint.replace(/\/$/, '') + '/api/demo-ask', {
      method: 'POST', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({trade, question: item.q}), signal:controller.signal
    });
    if (!response.ok) return;
    const data = await response.json();
    if (controller !== activeRequest || controller.signal.aborted || !validPreview(data, trade)) return;
    renderAiCards(data, 'Sample from the reply service. No customer is contacted.');
  } catch {
    // Keep the matching local sample on timeout, cancellation or service errors.
  } finally {
    clearTimeout(timer);
    if (controller === activeRequest) activeRequest = null;
  }
}
function setAiTrade(key) {
  cancelPreview();
  aiTrade = key;
  const cfg = AI_PLAYBOOK[key];
  aiInput.value = '';
  aiInput.removeAttribute('aria-invalid');
  aiInput.disabled = $('aiAskBtn').disabled = $('aiCustom').hidden = key === 'care';
  aiPills.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.aiTrade === key)));
  aiPresetsBox.replaceChildren(...cfg.presets.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ai-preset';
    button.textContent = item.q;
    button.setAttribute('aria-pressed', String(index === 0));
    button.setAttribute('aria-controls', 'aiResults');
    button.addEventListener('click', () => previewPreset(index));
    return button;
  }));
  renderAiCards(cfg.presets[0], localNote);
}
function askCustomAi() {
  cancelPreview();
  const q = aiInput.value.trim();
  if (aiTrade === 'care') return;
  if (q.length < 3) {
    aiInput.setAttribute('aria-invalid', 'true');
    aiInput.focus();
    $('aiStatus').textContent = 'Type at least three characters or choose a sample above.';
    return;
  }
  aiInput.removeAttribute('aria-invalid');
  [...aiPresetsBox.children].forEach(node => node.setAttribute('aria-pressed', 'false'));
  renderAiCards(buildLocalAiReply(aiTrade, q), 'Local example. Your question stays on this page.', true);
}
aiPills.forEach(btn => btn.addEventListener('click', () => setAiTrade(btn.dataset.aiTrade)));
$('aiAskBtn').addEventListener('click', askCustomAi);
aiInput.addEventListener('input', () => aiInput.removeAttribute('aria-invalid'));
aiInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); askCustomAi(); }
});
setAiTrade('detailing');
