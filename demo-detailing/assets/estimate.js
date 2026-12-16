(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  if (location.protocol === 'file:') {
    document.querySelectorAll('[data-home]').forEach(a => a.href = '../index.html');
  }

  const photos = [
    ['Full view', 'Silver Porsche 911 GT3 in a concrete studio under strip lights'],
    ['Front end', 'Detail of the front bumper and headlight'],
    ['Rear quarter', 'Detail of the rear wheel arch and wing']
  ];
  let active = 0;
  const stage = document.querySelector('.photography');
  function browse(offset) {
    active = (active + offset + photos.length) % photos.length;
    stage.dataset.shot = active;
    stage.querySelector('img').alt = photos[active][1];
    byId('shot-id').textContent = String(active + 1).padStart(2, '0');
    byId('shot-title').textContent = photos[active][0];
  }
  byId('prev').addEventListener('click', () => browse(-1));
  byId('next').addEventListener('click', () => browse(1));

  // Illustrative [low USD, high USD, first day, last day] for each class.
  const models = {
    coupe: { ceramic:[850,1250,1,2], front:[1850,2400,2,3], stealth:[5800,7400,4,6], track:[2550,3200,3,4] },
    suv: { ceramic:[1050,1450,2,3], front:[2150,2750,2,4], stealth:[6600,8600,5,7], track:[2900,3750,3,5] },
    specialty: { ceramic:[1200,1750,2,4], front:[2400,3300,3,4], stealth:[7300,9800,6,8], track:[3250,4450,4,6] }
  };
  const films = { ceramic:'Gloss coating', front:'Clear film', stealth:'Satin film', track:'High-impact film' };
  const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const diagram = document.querySelector('.diagram');
  const selected = group => document.querySelector('input[name="' + group + '"]:checked');
  function quote() {
    const car = selected('vehicle');
    const pack = selected('package');
    const [low, high, first, last] = models[car.value][pack.value];
    diagram.dataset.package = pack.value;
    diagram.dataset.vehicle = car.value;
    byId('layer').textContent = films[pack.value];
    byId('class-name').textContent = car.labels[0].textContent.trim();
    byId('summary').textContent = pack.labels[0].querySelector('strong').textContent;
    byId('price').textContent = usd.format(low) + ' to ' + usd.format(high);
    byId('price-jump').textContent = byId('price').textContent;
    byId('duration').textContent = first + ' to ' + last + ' days';

    // Use the same sample prices and turnaround as the configurator.
    const vehicle = {coupe:'a sedan', suv:'an SUV', specialty:'a truck'}[car.value];
    const label = byId('summary').textContent;
    const prep = pack.value === 'ceramic' ? 'paint correction' : 'old film removal';
    byId('reply-question').textContent = 'I have ' + vehicle + '. What would ' + label + ' cost, and when could I pick it up?';
    byId('reply-text').textContent = 'For ' + vehicle + ', plan on ' + byId('price').textContent +
      ' and ' + byId('duration').textContent + ' in the shop. We check for ' + prep +
      ' before we confirm the price. What year and model do you drive?';
    byId('reply-note').textContent = byId('class-name').textContent + ' / ' + label +
      '. Confirm prep and check the calendar before offering a drop-off time.';
  }
  document.querySelector('.choices').addEventListener('change', quote);
  window.addEventListener('pageshow', quote);
  quote();

  const modal = byId('alert');
  byId('simulate').addEventListener('click', () => {
    byId('request-vehicle').textContent = byId('class-name').textContent;
    byId('request-package').textContent = byId('summary').textContent;
    byId('request-price').textContent = byId('price').textContent;
    byId('request-time').textContent = byId('duration').textContent;
    modal.showModal();
  });
  for (const id of ['close','back']) byId(id).addEventListener('click', () => modal.close());
  modal.addEventListener('click', (event) => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
})();