// The three formulas for the sales funnel.
function calculateTargets(revenue, orderValue, leadRate, prospectRate) {
  const customers = Math.ceil(revenue / orderValue);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);
  return { customers, leads, prospects };
}

function update() {
  const get = id => document.getElementById(id);
  const revenue = Number(get('revenue').value);
  const order = Number(get('order').value);
  if (revenue <= 0 || order <= 0) return;
  const targets = calculateTargets(revenue, order, Number(get('leadRate').value), Number(get('prospectRate').value));
  for (const id of ['customers', 'leads', 'prospects']) {
    get(id).textContent = targets[id];
  }
}
document.querySelectorAll('input, select').forEach(element => element.addEventListener('input', update));
update();
