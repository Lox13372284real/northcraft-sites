(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const menu = $('.menu-toggle');
  const header = $('.masthead');
  const collapse = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) collapse();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) collapse();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      collapse();
      menu.focus();
    }
  });
  matchMedia('(max-width:64rem)').addEventListener('change', collapse);

  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    }, { threshold: .08 });
    document.querySelectorAll('[data-reveal]').forEach(block => observer.observe(block));
  }

  // Use the service index as the source of truth for both paths into the finder.
  const services = Array.from(document.querySelectorAll('#services details'));
  const steps = [
    {
      question: 'What would help most?',
      options: services.map(service => ({
        label: service.dataset.focus,
        value: service.querySelector('summary').textContent,
        tip: service.dataset.tip
      }))
    },
    {
      question: 'How often would you like help?',
      options: [
        { label: 'A few visits a week', tip: 'Choose the days and times when extra help would make the biggest difference.' },
        { label: 'Every day', tip: 'Walk through a typical day to decide which hours to cover each day.' },
        { label: 'Overnight or around the clock', tip: 'Talk through bedtime, overnight needs and the handoff in the morning.' },
        { label: 'Not sure yet', tip: 'Start with a typical week and note when family or friends are already available.' }
      ]
    },
    {
      question: 'When would you like to start?',
      options: [
        { label: 'This week', tip: 'Call our Tulsa office to check availability this week.' },
        { label: 'In 2 to 4 weeks', tip: 'Pick a date in the next 2 to 4 weeks and ask about arranging a first visit.' },
        { label: 'Just planning ahead', tip: 'Keep this plan for a family conversation. Call when you are ready to discuss a first visit.' }
      ]
    }
  ];

  const intake = $('#intake');
  const question = $('#question');
  const answers = $('#answers');
  const result = $('#result');
  const selection = $('#selection');
  const roadmap = [...document.querySelectorAll('#roadmap li')];
  const meter = [...document.querySelectorAll('.meter i')];
  const preview = $('#simBox');
  const previewButton = $('#simBtn');
  const back = $('#back');
  const restart = $('#restart');
  let step = 0;
  let selections = [];

  function showPreview(open) {
    preview.hidden = !open;
    previewButton.setAttribute('aria-expanded', String(open));
    previewButton.lastChild.textContent = open ? ' Hide notification' : ' Preview notification';
  }

  // Local demonstration only. No form submission, storage or personal data.
  function fillRoadmap() {
    const [focus, schedule, start] = selections;
    $('#recommendation').textContent = focus.tip;
    $('#scheduleTip').textContent = schedule.label + ': ' + schedule.tip;
    $('#timelineTip').textContent = start.tip;
    const details = preview.querySelector('dl');
    details.replaceChildren();
    selections.forEach((option, index) => {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = roadmap[index].querySelector('b').textContent + ':';
      description.textContent = option.value || option.label;
      details.append(term, description);
    });
  }

  function trackProgress() {
    const done = step === steps.length;
    $('#status').textContent = done ? 'Your care plan roadmap' : 'Step ' + (step + 1) + ' of ' + steps.length;
    roadmap.forEach((item, index) => {
      const pick = selections[index];
      const complete = index < step;
      item.querySelector('span').textContent = complete ? (pick.value || pick.label) : '';
      item.classList.toggle('complete', complete);
      item.setAttribute('aria-current', index === step ? 'step' : 'false');
      meter[index].classList.toggle('filled', index <= step);
    });
    // Keep the previous answers in view on phones, where the side rail is hidden.
    selection.hidden = done || step === 0;
    [...selection.children].forEach((row, index) => {
      const selected = index < step && !done ? selections[index] : null;
      row.hidden = !selected;
      row.querySelector('span').textContent = selected ? (selected.value || selected.label) : '';
    });
    back.hidden = restart.hidden = step === 0;
    answers.hidden = done;
    result.hidden = !done;
    showPreview(false);
  }

  function render(focus = true) {
    trackProgress();
    answers.replaceChildren();
    const current = steps[step];
    question.textContent = current ? current.question : selections[0].value;
    intake.dataset.step = step;
    if (!current) {
      fillRoadmap();
    } else {
      current.options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'answer';
        button.type = 'button';
        button.textContent = option.label;
        button.setAttribute('aria-pressed', String(selections[step] === option));
        button.addEventListener('click', event => {
          selections[step] = option;
          step += 1;
          render();
          const target = result.hidden ? answers : result;
          if (event.detail && !reduced.matches && target.animate) {
            target.animate(
              [{ opacity: .6, transform: 'translateX(7px)' }, { opacity: 1, transform: 'none' }],
              { duration: 210, easing: 'cubic-bezier(.21,.8,.27,1)' }
            );
          }
        });
        answers.append(button);
      });
    }
    if (focus) {
      question.focus({ preventScroll: true });
      const bounds = intake.getBoundingClientRect();
      if (bounds.top < header.offsetHeight || bounds.bottom > innerHeight) {
        intake.scrollIntoView({ block: 'start' });
      }
    }
  }

  back.addEventListener('click', () => {
    step = Math.max(0, step - 1);
    render();
  });
  restart.addEventListener('click', () => {
    selections = [];
    step = 0;
    render();
  });
  previewButton.addEventListener('click', () => {
    showPreview(preview.hidden);
    if (!preview.hidden) preview.scrollIntoView({ block: 'nearest' });
  });
  services.forEach((service, index) => {
    service.querySelector('[data-plan]').addEventListener('click', () => {
      selections = [steps[0].options[index]];
      step = 1;
      render(false);
      question.focus({ preventScroll: true });
    });
  });
  render(false);
})();
