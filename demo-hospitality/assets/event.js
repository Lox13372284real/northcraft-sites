(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const form = one('#choices');
  const menu = one('#menu-state');
  const dialog = one('#inquiry');
  const price = one('#price');
  const simulate = one('#simulate');
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });
  const base = {
    corporate: [[750, 950], [1150, 1450], [1850, 2400]],
    wedding: [[925, 1200], [1400, 1800], [2250, 2850]],
    buyout: [[1800, 2400], [3100, 4200], [5200, 6900]]
  };
  const extras = {
    matcha: {name: 'Matcha Bar', amounts: [150, 245, 395]},
    pastry: {name: 'Pastry Table', amounts: [225, 435, 850]},
    cups: {name: 'Custom Branded Cups', amounts: [110, 175, 290]}
  };
  const compact = range => range.map(value => money.format(value)).join('–');
  const fields = () => {
    const current = new FormData(form);
    const event = current.get('occasion');
    const group = Number(current.get('guests'));
    const selected = current.getAll('extras');
    const guestLabel = one('[name="guests"]:checked+span').textContent + ' guests';
    const service = one('[name="occasion"]:checked+span').textContent;
    const additional = selected.reduce((total, key) => total + extras[key].amounts[group], 0);
    const total = base[event][group].map(amount => amount + additional);
    return {event, group, selected, service, guestLabel, total};
  };
  const line = (name, value) => {
    const row = document.createElement('div');
    row.className = 'line';
    const text = document.createElement('span');
    const amount = document.createElement('b');
    text.textContent = name;
    amount.textContent = value;
    row.append(text, amount);
    return row;
  };
  function update() {
    const {event, group, selected, service, guestLabel, total} = fields();
    const rows = [line(service, compact(base[event][group])), line(guestLabel, 'Included')];
    for (const [key, item] of Object.entries(extras)) {
      const amount = '+' + money.format(item.amounts[group]);
      one('#cost-' + key).textContent = amount;
      if (selected.includes(key)) rows.push(line(item.name, amount));
    }
    one('#receipt-lines').replaceChildren(...rows);
    price.value = compact(total);
    one('#mini-price').textContent = price.value;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      price.animate([{transform:'translateY(2px)',opacity:.72}, {transform:'none',opacity:1}], {duration:220,easing:'ease-out'});
    }
    all('.quick').forEach(button => {
      const key = button.dataset.extra;
      const active = selected.includes(key);
      const action = active ? 'Remove ' + extras[key].name + ' from event' : 'Add ' + extras[key].name + ' to event';
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', action);
      button.title = action;
    });
    menu.replaceChildren();
    if (selected.length) {
      const link = document.createElement('a');
      link.href = '#builder';
      link.textContent = 'View estimate';
      menu.append(selected.length + (selected.length === 1 ? ' extra' : ' extras') + ' selected. ', link);
    }
  }
  form.addEventListener('change', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  all('.quick').forEach(button => button.addEventListener('click', () => {
    const box = one('[name="extras"][value="' + button.dataset.extra + '"]');
    box.checked = !box.checked;
    update();
  }));
  // This demo is entirely local. Never collect contact details or submit a form.
  one('#open-inquiry').addEventListener('click', () => {
    const {selected, service, guestLabel, total} = fields();
    one('#dialog-heading').textContent = 'Booking inquiry';
    one('#inquiry-note').textContent = 'Preview the details that would go to the café. This simulation sends nothing and does not reserve a date.';
    one('#inquiry-details').replaceChildren(
      line(service, guestLabel),
      line(selected.map(key => extras[key].name).join(', ') || 'No extras', ''),
      line('Estimate', compact(total))
    );
    simulate.dataset.state = 'ready';
    simulate.textContent = 'Simulate inquiry';
    dialog.showModal();
  });
  simulate.addEventListener('click', () => {
    if (simulate.dataset.state === 'done') {
      dialog.close();
      return;
    }
    one('#dialog-heading').textContent = 'Booking desk preview';
    one('#inquiry-note').textContent = 'Simulated lead alert: a new Seattle event inquiry is ready for review. Nothing was sent or reserved.';
    one('#inquiry-note').setAttribute('role', 'status');
    simulate.dataset.state = 'done';
    simulate.textContent = 'Return to my estimate';
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  if (location.protocol === 'file:') {
    all('[data-studio]').forEach(link => {link.href = '../index.html';});
  }
  update();
})();

