(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const sprint = get('sprint'), growth = get('growth');
  const credit = get('credit'), ai = get('ai'), aicare = get('aicare'), care = get('care'), seo = get('seo'), rush = get('rush');
  const summary = document.querySelector('textarea');
  const copyLabel = get('copy').querySelector('span');
  const defaultNote = get('notice').textContent;
  const price = {sprint:590, growth:1490, ai:290, aicare:149, care:99, seo:250, rush:150};
  const format = new Intl.NumberFormat('en-US', {
    style:'currency', currency:'USD', maximumFractionDigits:0
  });
  const usd = v => format.format(v);
  const text = (id, value) => { get(id).textContent = value; };
  const params = new URLSearchParams(location.search);
  const query = params.get('plan');
  if (query === 'growth') growth.checked = true;
  else sprint.checked = true;
  if (params.get('ai') === '1') ai.checked = true;

  function update(evt) {
    if (evt && evt.target === aicare && aicare.checked) care.checked = false;
    if (evt && evt.target === care && care.checked) aicare.checked = false;
    const full = growth.checked;
    const title = full ? 'Growth' : 'Conversion Sprint';
    const base = full ? price.growth : price.sprint;
    // Mutually exclusive adjustments are cleared, never silently restored.
    rush.disabled = full;
    credit.disabled = !full;
    if (full) rush.checked = false;
    else credit.checked = false;
    const useCredit = full && credit.checked;
    const urgent = !full && rush.checked;
    const months = aicare.checked ? price.aicare : care.checked ? price.care : 0;
    const total = base - (useCredit ? price.sprint : 0)
                    + (ai.checked ? price.ai : 0)
                    + (seo.checked ? price.seo : 0) + (urgent ? price.rush : 0);
    const delivery = full ? '5 days' : urgent ? '24h, if confirmed' : '48 hours';
    text('credit-note', full
      ? 'For a fully paid $590 Sprint, request Growth for the same site within 14 calendar days of handoff. We verify eligibility before quoting.'
      : 'Upgrade the same site within 14 calendar days of Sprint handoff and the full $590 counts toward Growth.');
    text('rush-note',full ? 'Not available for Growth. Sprint only.'
      : 'Sprint only. Requires a confirmed slot and all materials.');
    get('credit-option').hidden = !full;
    get('deduction').hidden = !useCredit;
    get('ai-row').hidden = !ai.checked;
    get('search-row').hidden = !seo.checked;
    get('rush-row').hidden = !urgent;
    text('package', title);
    text('base', usd(base));
    text('delivery', delivery);
    text('once',usd(total));
    text('monthly',usd(months) + '/mo');
    text('monthly-label', aicare.checked ? 'Managed AI & Care' : care.checked ? 'Basic Website Care' : 'Monthly care');
    text('mini',usd(total)+(months ? ' + ' + usd(months) + '/mo' : ''));
    const lines = [
      'Hi Alex, please review this scope and confirm a start date.',
      '',
      title + ': ' + usd(base) + ' USD',
      full ? 'Up to six pages with service details, a portfolio and an inquiry flow.'
           : 'One landing page with a quote tool or an inquiry form.'
    ];
    if (useCredit) lines.push('Please verify my $590 Sprint credit (fully paid Sprint, same site, upgrade requested within 14 calendar days of handoff). Subtract $590 only if eligible.');
    if (ai.checked) lines.push('24/7 AI Lead-Catcher Setup: +$290 once for email replies and phone alerts. Please confirm the pricing rules and test the 15-second response target.');
    if (seo.checked) lines.push('Local SEO: +$250 once for local service-area copy and internal links.');
    if (urgent) lines.push('Rush: +$150 once, only with a confirmed 24h slot and all materials ready.');
    lines.push(
      '',
      'One-time estimate: ' + usd(total) + ' USD' + (useCredit ? ' with credit, pending verification' : urgent ? ' including Rush, subject to availability' : ''),
      aicare.checked ? 'Optional Managed AI & Website Care: $149 USD/month (cancel anytime) for reply management, content edits and review follow-ups. Requires a new or existing setup.'
        : care.checked ? 'Optional Basic Website Care: $99 USD/month (cancel anytime) for monthly checks and small content updates.'
        : 'Monthly care: not requested ($0/month).',
      'Target: ' + delivery + ' after scope, materials and a start date are confirmed.',
      '',
      'Please confirm the final price and timing in writing before any work or payment.'
    );
    summary.value = lines.join('\n');
    copyLabel.textContent = 'Copy brief for review';
    text('notice', defaultNote);
  }
  document.querySelectorAll('input').forEach(input => input.addEventListener('change', update));
  get('copy').addEventListener('click', async () => {
    const brief = summary.value;
    try {
      await navigator.clipboard.writeText(brief);
      if (brief !== summary.value) return;
      copyLabel.textContent = 'Brief copied';
      text('notice','Paste this into your reply to Alex. Nothing was sent, booked or charged.');
    } catch {
      if (brief !== summary.value) return;
      get('review').open = true;
      text('notice','Copy the selected text below and paste it into your reply. Nothing was sent.');
      summary.focus();
      summary.select();
      summary.setSelectionRange(0, brief.length);
      summary.scrollIntoView({block:'nearest'});
    }
  });
  const dock = document.querySelector('.dock');
  const watch = new IntersectionObserver(([entry]) => {
    dock.classList.toggle('away', entry.isIntersecting || entry.boundingClientRect.top < 0);
  },{rootMargin:'0px 0px -82px 0px'});
  watch.observe(get('estimate'));
  update();
})();