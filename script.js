// The three formulas for the sales funnel.
function calculateTargets(revenue, orderValue, leadRate, prospectRate) {
  const customers = Math.ceil(revenue / orderValue);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);
  return { customers, leads, prospects };
}

const translations = {
  en: { settings: 'Campaign settings', language: 'Language', currency: 'Currency', start: 'Campaign start', end: 'Campaign end', revenue: 'Total revenue', order: 'Average order value', forecast: 'Campaign forecast', prospects: 'Prospects', leads: 'Leads', customers: 'Customers', monthly: 'Cumulative monthly targets', leadRate: 'Lead response rate', prospectRate: 'Prospect response rate', month: 'Month', error: 'Enter positive amounts and a valid date range (up to 60 months).', note: 'Currency changes the label only; no exchange rate is applied.' },
  bg: { settings: 'Настройки на кампанията', language: 'Език', currency: 'Валута', start: 'Начало на кампанията', end: 'Край на кампанията', revenue: 'Целеви оборот', order: 'Средна поръчка', forecast: 'Прогноза', prospects: 'Контакти', leads: 'Потенциални клиенти', customers: 'Клиенти', monthly: 'Натрупани месечни цели', leadRate: 'Конверсия от потенциални клиенти', prospectRate: 'Конверсия от контакти', month: 'Месец', error: 'Въведете положителни суми и валиден период (до 60 месеца).', note: 'Валутата сменя означението, без да преизчислява сумите.' }
};

function update() {
  const get = id => document.getElementById(id);
  const language = get('language').value;
  const t = translations[language];
  document.documentElement.lang = language;
  document.querySelectorAll('[data-text]').forEach(element => {
    element.textContent = t[element.dataset.text];
  });
  const symbol = { USD: '$', EUR: '€', BGN: 'лв.' }[get('currency').value];
  document.querySelector('label[for="revenue"]').textContent = t.revenue + ' (' + symbol + ')';
  document.querySelector('label[for="order"]').textContent = t.order + ' (' + symbol + ')';
  get('currencyNote').textContent = t.note;

  const revenue = Number(get('revenue').value);
  const order = Number(get('order').value);
  const leadRate = Number(get('leadRate').value);
  const prospectRate = Number(get('prospectRate').value);
  const start = new Date(get('start').value);
  const end = new Date(get('end').value);
  // One period is approximately 30 days; a partial period counts as one.
  const months = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24 * 30)));

  get('leadValue').textContent = leadRate + '%';
  get('prospectValue').textContent = prospectRate + '%';
  get('chart').replaceChildren();
  if (!Number.isFinite(revenue) || !Number.isFinite(order) || revenue <= 0 || order <= 0 || !Number.isFinite(months) || end < start || months > 60) {
    get('error').textContent = t.error;
    for (const id of ['customers', 'leads', 'prospects']) {
      get(id).textContent = '—';
      get(id + 'Percent').textContent = '—';
    }
    return;
  }
  get('error').textContent = '';
  const targets = calculateTargets(revenue, order, leadRate, prospectRate);
  if (!Object.values(targets).every(Number.isSafeInteger)) {
    get('error').textContent = t.error;
    for (const id of ['customers', 'leads', 'prospects']) {
      get(id).textContent = '—';
      get(id + 'Percent').textContent = '—';
    }
    return;
  }
  for (const id of ['customers', 'leads', 'prospects']) {
    get(id).textContent = targets[id].toLocaleString(language);
    get(id + 'Percent').textContent = Math.round(targets[id] / targets.prospects * 100) + '%';
  }

  for (let month = 1; month <= months; month++) {
    const row = document.createElement('div');
    row.className = 'chart-row';
    const label = document.createElement('span');
    label.className = 'month-label';
    label.textContent = t.month + ' ' + month;
    const bars = document.createElement('div');
    bars.className = 'chart-bars';
    const values = [];
    for (const [id, color] of [['prospects', 'p'], ['leads', 'l'], ['customers', 'c']]) {
      const count = Math.ceil(targets[id] * month / months);
      values.push(t[id] + ': ' + count);
      const bar = document.createElement('div');
      bar.className = 'bar ' + color;
      bar.style.width = count / targets.prospects * 100 + '%';
      bar.title = t[id] + ': ' + count;
      bars.appendChild(bar);
    }
    const detail = document.createElement('span');
    detail.className = 'chart-values';
    detail.textContent = values.join(' · ');
    bars.appendChild(detail);
    row.append(label, bars);
    get('chart').appendChild(row);
  }
}

// Recalculate whenever the user changes a setting.
document.querySelectorAll('input, select').forEach(element => {
  element.addEventListener('input', update);
});
update();
