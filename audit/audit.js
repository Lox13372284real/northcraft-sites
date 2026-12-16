'use strict';
// All selections and the optional draft exist only for the life of this tab.
(() => {
  const $ = id => document.getElementById(id);
  const svg = 'http://www.w3.org/2000/svg';
  const icon = key => {
    const el = document.createElementNS(svg, 'svg');
    const use = document.createElementNS(svg, 'use');
    el.setAttribute('class', 'icon');
    el.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#' + key);
    el.append(use);
    return el;
  };
  if (location.protocol === 'file:') {
    document.querySelectorAll('[data-home]').forEach(link => { link.href = '../index.html'; });
  }
  // The dial is illustrative until a score is available. Don't imply a result mid-quiz.
  for (let index = 0; index <= 100; index++) {
    const group = document.createElementNS(svg, 'g');
    group.setAttribute('transform', 'rotate(' + index * 1.8 + ' 242 234)');
    const tick = document.createElementNS(svg, 'path');
    const major = index % 10 === 0;
    tick.setAttribute('d', 'M23 234h' + (major ? 28 : (index % 5 ? 10 : 19)));
    tick.setAttribute('stroke-width', major ? '4' : '2.4');
    group.append(tick);
    if (index % 20 === 0) {
      const text = document.createElementNS(svg, 'text');
      text.textContent = index;
      text.setAttribute('transform', 'translate(81 234) rotate(' + (-index * 1.8) + ')');
      group.append(text);
    }
    $('ticks').append(group);
  }
  const businesses = [
    ['Auto detailing', 'car', 'Get a quote', 'vehicle model and service', 'a finished vehicle in daylight', 'a specific finish or service'],
    ['Home projects', 'home', 'Plan my project', 'project type and ZIP code', 'a finished project in its setting', 'a finished project in your area'],
    ['Food & events', 'cup', 'Check availability', 'event date and guest count', 'a table set for a real event', 'a specific event or menu'],
    ['Skin & wellness', 'leaf', 'Book a consultation', 'service and preferred time', 'the consultation room', 'the consultation experience'],
    ['Home care', 'care', 'Ask about care', 'service area and preferred time', 'your care team, with permission', 'the onboarding process'],
    ['Other services', 'other', 'Request a quote', 'service and preferred timing', 'your team at work', 'a specific service']
  ];
  // Scores always use 20/10/0 from first to last. A business type never costs points.
  const questions = [
    {
      title: 'What kind of business do you run?',
      hint: 'Choose the closest match to tailor your tips.',
      choices: businesses.map(item => item[0])
    },
    {
      area: 'Web address', priority: 4,
      title: 'Where do people find your website?',
      hint: 'Think about the link you share with new customers.',
      choices: ['On my own domain', 'On a website builder’s subdomain', 'Only on social media or a directory'],
      tips: [
        ['Check your links', 'Open your business listing on a phone. Make sure it lands on your current domain and shows the right service.'],
        ['Use a branded address', 'Connect a domain matching your business name to your existing site. Use that same address in your listings.'],
        ['Give inquiries a home', 'Create one page you control with your location, main service and a direct inquiry button. Link to it from your profiles.']
      ]
    },
    {
      area: 'Mobile', priority: 0,
      title: 'What can a visitor do on the first phone screen?',
      hint: 'Before scrolling, zooming or opening a menu.',
      choices: ['See the service and tap the next step', 'Read the offer, but not take action', 'Neither without zooming or scrolling'],
      tips: [
        ['Try a smaller screen', 'Check the first screen on a small phone. Keep “{cta}” clear of the cookie banner and browser controls.'],
        ['Bring the button up', 'Place one “{cta}” button directly below your service headline, before the photo gallery.'],
        ['Simplify the first screen', 'Name your service and town, then add “{cta}” above the first photo.']
      ]
    },
    {
      area: 'Inquiry path', priority: 1,
      title: 'How easy is it to start an inquiry?',
      hint: 'Count the steps from your homepage, not the time it takes you to reply.',
      choices: ['One tap to a short form or booking tool', 'Several pages or a long form', 'Visitors have to call or hunt for details'],
      tips: [
        ['Check the handoff', 'Use a test inquiry on your phone. Time the confirmation and check that it tells the customer when to expect a personal reply. Aim for 15 seconds.'],
        ['Shorten the first step', 'Ask for {fields} and a way to reply. A short confirmation can cover the next step while you are on a job.'],
        ['Make it easy to ask after hours', 'Put a short form beside your number. Set up a reply for common questions and a one-line note to your phone. Keep custom quotes for the site visit.']
      ]
    },
    {
      area: 'Photography', priority: 3,
      title: 'What do your main photos show?',
      hint: 'Look at the images a new visitor would see first.',
      choices: ['Clear, recent photos of our own work', 'A mix of real and stock or older photos', 'Generic images or no photos'],
      tips: [
        ['Check the mobile crop', 'Review the phone crop of your best photo. Keep the subject visible and add a short caption explaining the service.'],
        ['Lead with your own work', 'Move a current photo of {photo} above the stock imagery. Caption it with what you provided.'],
        ['Show a real example', 'Replace the generic opener with one well-lit photo of {photo}. Use an image you have permission to share.']
      ]
    },
    {
      area: 'Trust', priority: 2,
      title: 'Can visitors verify your reputation?',
      hint: 'Think reviews or references near the point of inquiry.',
      choices: ['Yes, there’s proof with a source nearby', 'Yes, but it’s buried or hard to verify', 'Not yet'],
      tips: [
        ['Verify the source', 'Open the source link from a phone. Check that it shows the correct business and still supports the example on your page.'],
        ['Move proof closer', 'Link to an authentic review about {proof} beside the inquiry button. Keep private customer details out.'],
        ['Add verifiable proof', 'With permission, show {proof} or link to a verified business listing.']
      ]
    }
  ];
  const selections = [];
  let step = 0;
  let priorities = [];
  let score = null;
  let draftText = '';

  function show(section, focusId) {
    for (const id of ['quiz', 'result', 'proposal']) $(id).hidden = id !== section;
    if (section !== 'quiz' && window.scrollY > 0) window.scrollTo(0, 0);
    if (focusId) $(focusId).focus({preventScroll: true});
  }
  function invalidateDraft() {
    $('draft').hidden = true;
    $('preview').hidden = false;
    $('copy-status').textContent = $('message').textContent = $('error').textContent = draftText = '';
    $('compose').removeAttribute('href');
    $('site').removeAttribute('aria-invalid');
  }
  function reset() {
    selections.length = 0;
    step = 0;
    score = null;
    priorities = [];
    $('site').value = '';
    invalidateDraft();
    $('method').open = false;
    $('readout').hidden = true;
    $('caption').hidden = false;
    $('needle').removeAttribute('transform');
    $('needle').classList.remove('scored');
    $('tips').replaceChildren();
    $('breakdown').replaceChildren();
    window.scrollTo(0, 0);
    renderQuestion();
  }
  function renderQuestion(initial = false) {
    const q = questions[step];
    $('progress').textContent = 'Question 0' + (step + 1) + ' / 06';
    Array.from(document.querySelectorAll('.segments i')).forEach((el, idx) => el.classList.toggle('on', idx <= step));
    $('question').textContent = q.title;
    $('hint').textContent = q.hint;
    $('answers').replaceChildren();
    $('answers').classList.toggle('industry', step === 0);
    $('back').hidden = $('reset').hidden = step === 0;
    $('privacy').hidden = step !== 0;
    q.choices.forEach((label, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.dataset.choice = index;
      if (selections[step] === index) button.setAttribute('aria-pressed', 'true');
      const text = document.createElement('span');
      text.textContent = label;
      if (step === 0) button.append(icon(businesses[index][1]));
      button.append(text, icon('arrow'));
      button.addEventListener('click', event => {
        if (event.detail > 1) return; // Do not let a double-click answer the next question.
        selections[step] = index;
        if (++step === questions.length) renderResults();
        else renderQuestion();
      });
      $('answers').append(button);
    });
    show('quiz', initial ? null : 'question');
    if (!initial && $('question').getBoundingClientRect().top < 12) $('question').scrollIntoView({block:'center'});
    if (!initial && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('body').animate([{transform:'translateY(5px)',opacity:0.7}, {transform:'none',opacity:1}], {duration:185});
    }
  }
  function renderResults() {
    const [business, , cta, fields, photo, proof] = businesses[selections[0]];
    const checks = questions.slice(1).map((q, i) => {
      const index = selections[i + 1];
      const [title, detail] = q.tips[index];
      return {
        area:q.area, priority:q.priority, points:20 - 10 * index, title,
        description:detail.replace('{cta}', cta).replace('{fields}', fields).replace('{photo}', photo).replace('{proof}', proof)
      };
    });
    score = checks.reduce((total, c) => total + c.points, 0);
    $('number').textContent = score;
    $('readout').hidden = false;
    $('caption').hidden = true;
    $('needle').classList.add('scored');
    $('needle').setAttribute('transform', 'rotate(' + (score * 1.8) + ' 242 234)');
    $('accessible-score').textContent = 'Your score is ' + score + ' out of 100. ';
    $('verb').textContent = score === 100 ? 'verify' : 'try';
    $('result-type').textContent = business + ' / Your checklist';
    $('summary').textContent = score === 100
      ? 'All five basics are in place according to your answers. Test them with a real visitor.'
      : 'Start with the first item. This is a checklist, not a conversion forecast.';
    $('breakdown').replaceChildren();
    checks.forEach(check => {
      const row = document.createElement('li');
      row.textContent = check.area + ': ' + check.points + '/20';
      $('breakdown').append(row);
    });
    priorities = checks.sort((a, b) => a.points - b.points || a.priority - b.priority).slice(0,3);
    $('tips').replaceChildren();
    priorities.forEach(tip => {
      const row = document.createElement('li');
      const title = document.createElement('h3');
      title.textContent = tip.title;
      const description = document.createElement('p');
      description.textContent = tip.description;
      row.append(title, description);
      $('tips').append(row);
    });
    show('result', 'result-title');
  }

  function publicOrigin(input) {
    const raw = input.trim();
    if (!raw || /[\s\\<>\x00-\x1f\x7f]/.test(raw)) return null;
    const normalized = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
    const authority = normalized.split('://')[1].split(/[/?#]/)[0];
    if (!authority || /[@:%]/.test(authority)) return null;
    try {
      const url = new URL(normalized);
      if (!['http:', 'https:'].includes(url.protocol) || url.port || url.username || url.password) return null;
      const host = url.hostname;
      if (host.length > 253 || !/^[a-z0-9.-]+$/i.test(host)) return null;
      const labels = host.split('.');
      const tld = labels.at(-1);
      if (labels.length < 2 || !/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i.test(tld)) return null;
      if (['internal','localhost','local','test','invalid','example','home','onion','arpa','lan'].includes(tld)) return null;
      if (labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
      return url.origin;
    } catch { return null; }
  }
  function preview() {
    invalidateDraft();
    const site = publicOrigin($('site').value);
    if (!site) {
      $('site').setAttribute('aria-invalid','true');
      $('error').textContent = 'Enter a public domain such as example.com, without credentials or a port.';
      $('site').focus();
      return;
    }
    $('site').value = site;
    const subject = 'Free mobile concept request | ' + businesses[selections[0]][0];
    const body = [
      'Hi Alex,', '',
      'Could you send me a free first mobile concept for ' + site + '?',
      'My business: ' + businesses[selections[0]][0] + '.',
      'Self-assessment: ' + score + '/100.',
      'My three checks:',
      ...priorities.map((item, index) => (index + 1) + '. ' + item.title),
      '', 'Email works best for me. Thank you!'
    ].join('\r\n');
    draftText = 'To: alex@northcraftsites.com\r\nSubject: ' + subject + '\r\n\r\n' + body;
    $('message').textContent = 'Subject: ' + subject + '\n\n' + body;
    $('compose').href = 'mailto:alex@northcraftsites.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('preview').hidden = true;
    $('draft').hidden = false;
    $('message').focus({preventScroll:true});
    if ($('draft-note').getBoundingClientRect().bottom > innerHeight) $('draft').scrollIntoView({block:'center'});
  }
  $('back').addEventListener('click', () => { if (step > 0) { step--; renderQuestion(); } });
  $('retake').addEventListener('click', reset);
  $('reset').addEventListener('click', reset);
  $('request').addEventListener('click', () => show('proposal', 'draft-title'));
  $('go-score').addEventListener('click', () => show('result', 'result-title'));
  $('site').addEventListener('input', invalidateDraft);
  $('site').addEventListener('keydown', e => { if (e.key === 'Enter') {e.preventDefault(); preview();} });
  $('preview').addEventListener('click', preview);
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      $('copy-status').textContent = 'Draft copied.';
    } catch {
      $('copy-status').textContent = 'Select the draft above and copy it manually.';
    }
  });
  renderQuestion(true);
})();
