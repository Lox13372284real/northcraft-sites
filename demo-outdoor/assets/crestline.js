(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const each = (selector, run) => document.querySelectorAll(selector).forEach(run);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"></use></svg>';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => motion.matches ? 'instant' : 'smooth';
  const count = (n, total) => String(n + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
  if (location.protocol === 'file:') each('[data-home]', el => el.setAttribute('href', '../index.html'));

  const menu = $('.hamburger');
  const openMenu = open => {
    $('#nav').classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!event.target.closest('.hamburger')) openMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      openMenu(false);
      menu.focus();
    }
  });

  const details = [
    ['Step lighting', 'Recessed lights mark each tread without lighting up the whole yard.'],
    ['Fireside seating', 'Low chairs keep the view open from the house.'],
    ['Garden borders', 'Layered planting softens the edge where stone meets lawn.']
  ];
  let detail = 1;
  function showDetail(index) {
    detail = (index + details.length) % details.length;
    $('#photo-count').textContent = count(detail, details.length);
    $('#note-title').textContent = details[detail][0];
    $('#note-copy').textContent = details[detail][1];
    each('[data-point]', (point, i) => point.setAttribute('aria-pressed', String(detail === i)));
    if (!motion.matches) $('.caption-note').animate([{opacity:.45, transform:'translateY(4px)'},{opacity:1, transform:'none'}], {duration:300});
  }
  each('[data-point]', button => button.addEventListener('click', () => showDetail(+button.dataset.point)));
  each('[data-shift]', button => button.addEventListener('click', () => showDetail(detail + Number(button.dataset.shift))));

  const projects = [
    {name:'Custom Pool', icon:'water', description:'Leave room for the walk around the water. We’ll map the sun, existing trees and the route for excavation equipment.', visit:'Look at the grade, utilities and equipment access, then mark a pool outline and a walking path.', bring:'A survey, if you have one, and a photo of your side gate.'},
    {name:'Outdoor Kitchen & Patio', icon:'patio', description:'Plan the short trip from fridge to grill. We’ll consider the prevailing breeze, afternoon shade and how guests move around the table.', visit:'Trace the route from the indoor kitchen and locate utilities, prep surfaces and shaded seating.', bring:'A list of appliances and the number of people you usually host.'},
    {name:'Multi-Level Deck', icon:'deck', description:'Use a change in grade to make a place for dinner and a separate spot by the fire. We’ll sketch the steps between them.', visit:'Measure the drop from the back door to the lawn and sketch landings, railing lines and lighting.', bring:'Photos from the back door and from the lowest point of the yard.'},
    {name:'Polyaspartic Garage', icon:'garage', description:'Start at the slab, then work up to the finish. We’ll inspect the existing surface, door thresholds and storage that needs to stay.', visit:'Measure the garage, look for cracks or old coatings and identify a clear route for moving equipment.', bring:'A photo of the floor and a note about any past coatings.'}
  ];
  // The preview follows the selected space without quoting or booking.
  const inquiries = [
    ['Can a pool fit past our narrow side gate?', 'The gate width matters for equipment access. On a site visit, we can check the route and mark out the pool before we quote. Do you know the width of the opening?', 'Check equipment access and setbacks.'],
    ['Could we fit a grill and seating under our covered patio?', 'We can map the grill, seating and utility lines during a site visit before we quote. How many people do you usually host?', 'Check utilities and clearance around the grill.'],
    ['Could we build two levels on a sloped yard?', 'The drop from the back door to the lawn will guide the layout. We can measure it on a site visit before we quote. Which side of the yard slopes the most?', 'Measure the grade and sketch stair locations.'],
    ['Our garage floor has a crack. Can it still be coated?', 'We would need to inspect the slab before recommending a finish or quoting the work. Has the crack changed since you first spotted it?', 'Inspect the crack and check for old coatings.']
  ];
  function previewReply(index, when, yard) {
    const [question, response, note] = inquiries[index];
    document.getElementById('reply-question').textContent = question;
    document.getElementById('reply-text').textContent = response;
    const context = [projects[index].name, when && when.name, yard && yard.name].filter(Boolean);
    document.getElementById('reply-note').textContent = context.join(' / ') + '. ' + note;
  }
  const timeline = [
    {name:'Within 3 months', note:'Check site access and any permit needs first.'},
    {name:'3 to 6 months', note:'Work back from the season you want to use the space.'},
    {name:'6 to 12 months', note:'Compare layouts and materials before settling on a schedule.'},
    {name:'Just exploring', note:'Start with a sketch and keep the timing open.'}
  ];
  const sizes = [
    {name:'Compact', sub:'Under 1,000 sq ft', note:'Prioritize clear paths in a smaller footprint.'},
    {name:'Mid-size', sub:'1,000 to 3,000 sq ft', note:'Check the balance of built space and open ground.'},
    {name:'Expansive', sub:'Over 3,000 sq ft', note:'Identify useful zones and the routes between them.'},
    {name:'Not sure', sub:'Measure it on the visit', note:'Confirm the usable area at the property.'}
  ];
  const questions = [
    {title:'What are you planning?', caption:'Project type', choices:projects},
    {title:'When would you like to start?', caption:'Target timeline', choices:timeline},
    {title:'How big is the backyard?', caption:'Backyard size', choices:sizes}
  ];
  const list = $('#projects');
  list.innerHTML = projects.map((project, i) =>
    '<div class="project"><h3><button type="button" id="project-' + i + '" aria-expanded="' + (i === 0) + '" aria-controls="info-' + i + '">' + project.name + '<span aria-hidden="true"></span></button></h3>' +
    '<div class="info" id="info-' + i + '"' + (i ? ' hidden' : '') + '><p>' + project.description + '</p><button type="button" class="text-link" data-choose="' + i + '">Plan this space ' + icon('arrow') + '</button></div></div>'
  ).join('');
  function showProject(index) {
    const wasOpen = $('#project-' + index).getAttribute('aria-expanded') === 'true';
    const before = $('#project-' + index).getBoundingClientRect().top;
    each('.project h3 button', (button, i) => {
      const current = i === index && !wasOpen;
      button.setAttribute('aria-expanded', String(current));
      $('#info-' + i).hidden = !current;
    });
    if (!wasOpen) {
      if (step === 0) previewReply(index);
      $('#plan-title').textContent = projects[index].name;
      $('#plan-index').textContent = count(index, projects.length);
      $('#drawing').setAttribute('aria-label', 'Concept sketch: ' + projects[index].name);
      each('[data-plan]', (drawing,i) => drawing.setAttribute('visibility', i === index ? 'visible' : 'hidden'));
      if (!motion.matches) $('#drawing').animate([{opacity:0,scale:.98},{opacity:1,scale:1}], {duration:320});
    }
    const after = $('#project-' + index).getBoundingClientRect().top;
    if (after < 0 || before > window.innerHeight) $('#project-' + index).scrollIntoView({block:'center',behavior:behavior()});
  }
  each('.project h3 button', (button, i) => button.addEventListener('click', () => showProject(i)));

  // This is a studio demo. Only internal constant choices are rendered.
  // No forms, contact details, network requests, cookies or persistent storage.
  const stage = $('#questions');
  let step = 0;
  let answers = [];
  const back = '<button type="button" class="text-link back-icon" data-command="back">' + icon('arrow') + ' Back</button>';
  const restart = '<button type="button" class="text-link" data-command="reset">Start over</button>';
  function render(moveFocus = true) {
    let body;
    const project = projects[answers[0]];
    const when = timeline[answers[1]];
    const yard = sizes[answers[2]];
    previewReply(answers[0] ?? 0, when, yard);
    if (step < questions.length) {
      const question = questions[step];
      const context = answers.slice(0, step).map((value, i) => questions[i].choices[value].name).join(' · ');
      const label = step === 2 && answers[0] === 3 ? 'For the site context, an estimate is fine. We’ll measure the garage separately.' : '';
      body = '<h3 tabindex="-1" id="question-title">' + question.title + '</h3>' +
        (context ? '<p class="status-line">' + context + '</p>' : '') + (label ? '<p class="status-line">' + label + '</p>' : '') +
        '<div class="answers" role="group" aria-labelledby="question-title">' +
        question.choices.map((item, i) => {
          const active = i === answers[step];
          return '<button type="button" class="answer' + (active ? ' picked' : '') + '" data-value="' + i + '">' +
            (item.icon ? icon(item.icon) : '') + '<span class="choice">' + item.name + (item.sub ? '<small>' + item.sub + '</small>' : '') + '</span>' +
            icon(active ? 'tick' : 'arrow') + '</button>';
        }).join('') + '</div>' + (step ? '<div class="actions">' + back + restart + '</div>' : '');
    } else {
      const names = [project.name,when.name,yard.name === 'Not sure' ? 'To be measured' : yard.name + ' (' + yard.sub.toLowerCase() + ')'];
      const context = project.icon === 'garage' ? 'Confirm the floor area separately from the yard.' : yard.note;
      body = '<h3 tabindex="-1" id="question-title">Your site-visit brief.</h3><dl class="summary">' +
        questions.map((q, i) => '<div><dt>' + q.caption + '</dt><dd>' + names[i] + '</dd></div>').join('') + '</dl>' +
        '<div class="notes"><p><strong>On site.</strong> ' + project.visit + ' ' + context + '</p><p><strong>Timing.</strong> ' + when.note + '</p><p><strong>Bring along.</strong> ' + project.bring + '</p></div>' +
        '<div class="actions">' + back + restart + '<button type="button" class="cta dark" data-command="preview" aria-expanded="false" aria-controls="alert">Preview inquiry ' + icon('arrow') + '</button></div>' +
        '<div id="alert" class="inquiry" role="status" tabindex="-1" hidden><div class="alert-heading">' + icon('tick') + ' Simulated lead alert</div>' +
        '<p>To: Crestline planning team<br>Site visit request: ' + names[0] + '<br>Start: ' + names[1] + '<br>Backyard: ' + names[2] + '</p><small>Demo only. Nothing was sent or booked.</small></div>';
    }
    const progress = step < 3 ? 'Step ' + (step + 1) + ' of 3 · ' + questions[step].caption : '3 of 3 complete';
    stage.innerHTML = '<div class="question-body"><div class="progress"><span class="label">' + progress + '</span><div class="progress-track" aria-hidden="true">' +
      [0,1,2].map(i => '<span class="' + (i <= step ? 'filled' : '') + '"></span>').join('') + '</div></div>' + body + '</div>';
    if (moveFocus) {
      $('#question-title').focus({preventScroll:true});
      const box = stage.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({block:'start', behavior:behavior()});
    }
  }
  each('[data-choose]', (button, i) => button.addEventListener('click', () => {
    answers = [i]; step = 1; render();
  }));
  stage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-value')) {
      const next = Number(button.dataset.value);
      if (answers[step] !== next) answers.length = step;
      answers[step] = next;
      step++;
    } else if (button.dataset.command === 'back') {
      step = Math.max(0,step - 1);
    } else if (button.dataset.command === 'reset') {
      answers = []; step = 0;
    } else if (button.dataset.command === 'preview') {
      const alert = $('#alert');
      alert.hidden = !alert.hidden;
      button.setAttribute('aria-expanded', String(!alert.hidden));
      button.innerHTML = (alert.hidden ? 'Preview inquiry ' : 'Hide preview ') + icon('arrow');
      if (!alert.hidden) {
        alert.focus({preventScroll:true});
        alert.scrollIntoView({block:'nearest',behavior:behavior()});
      }
      return;
    }
    render();
  });
  render(false);
})();