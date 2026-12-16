'use strict';
// Direct-file previews should behave like their matching directory routes.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[data-route]').forEach(link => {
    const url = new URL(link.href);
    if (url.pathname.endsWith('/')) url.pathname += 'index.html';
    link.href = url.href;
  });
}
const byId = id => document.getElementById(id);
const samples = [...document.querySelectorAll('.sample')];
const active = byId('active-demo');
let front = samples.findIndex(sample => sample.dataset.position === 'front');
function turn(direction) {
  front = (front + direction + samples.length) % samples.length;
  samples.forEach((sample, i) => {
    const relative = (i - front + samples.length) % samples.length;
    sample.dataset.position = ['front', 'right', 'left'][relative];
  });
  active.href = samples[front].href;
  active.querySelector('span').textContent = 'Open ' + samples[front].dataset.name + ' demo';
}
byId('next').addEventListener('click', () => turn(1));
byId('prev').addEventListener('click', () => turn(-1));
byId('next').hidden = byId('prev').hidden = false;

// A visitor can copy a plain-text brief or open a draft. No requests or storage.
const builder = byId('builder');
const draft = byId('draft');
const notice = byId('notice');
const initialNotice = notice.textContent;
const dollars = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
function build() {
  const count = Number(builder.querySelector('input[name=pages]:checked').value);
  const goal = builder.querySelector('input[name=goal]:checked').value;
  const captureEl = builder.querySelector('input[name=capture]:checked');
  const withAi = captureEl && captureEl.value === 'ai';
  const unitRate = withAi ? 790 : 590;
  const halfRate = unitRate / 2;
  const focus = byId('focus').value.trim();
  const price = dollars.format(count * unitRate);
  const pages = count + (count === 1 ? ' landing page' : ' landing pages');
  byId('units').textContent = count + ' × $' + unitRate;
  byId('amount').textContent = price;
  byId('schedule').textContent = count === 1
    ? 'One 48-hour sprint. $' + halfRate + ' to start and $' + halfRate + ' on approval.'
    : 'Separate 48-hour sprints, scheduled in writing. $' + halfRate + ' to start each page and $' + halfRate + ' on approval.';
  const body = [
    'Hi Alex,',
    '',
    'Can you confirm your next available start date for ' + pages + ' this month?',
    '',
    'First campaign goal: ' + goal,
    'Lead capture setup: ' + (withAi ? 'AI replies with a 15-second target and an unbranded CRM webhook ($790/page)' : 'Standard inquiry form ($590/page)'),
    ...(focus ? ['Service and city: ' + focus] : []),
    'Scope: White-label source files and an unbranded walkthrough. No client contact.',
    'Budget: ' + price + ' USD at $' + unitRate + ' per page.',
    '',
    'Please reply by email with the next steps and the assets you need.'
  ].join('\n');
  draft.textContent = body;
  const subject = 'White-label brief: ' + pages;
  byId('email-draft').href = 'mailto:alex@northcraftsites.com?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body.replaceAll('\n', '\r\n'));
  notice.textContent = initialNotice;
}
builder.addEventListener('input', build);
window.addEventListener('pageshow', build);
build();
builder.hidden = false;
byId('copy').addEventListener('click', async () => {
  try {
    const snapshot = draft.textContent;
    await navigator.clipboard.writeText(snapshot);
    if (snapshot !== draft.textContent) return;
    notice.textContent = 'Brief copied. Paste it into an email to alex@northcraftsites.com.';
  } catch {
    draft.closest('details').open = true;
    const range = document.createRange();
    range.selectNodeContents(draft);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = 'Draft selected. Choose Copy, then email alex@northcraftsites.com.';
  }
});
