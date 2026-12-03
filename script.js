/* ===== MENU DATA: edit dishes here ===== */
const MENU = {
  Monday:   { lunch:[["Chicken Biryani","🍛","Fragrant rice with tender chicken"],["Aloo Palak","🥬","Potato and spinach curry"],["Raita &amp; Salad","🥗","Fresh and cooling"]],
              dinner:[["Daal Chawal","🍲","Yellow daal with steamed rice"],["Mix Sabzi","🥕","Seasonal vegetables"],["Roti","🫓","Soft, fresh from the tawa"]] },
  Tuesday:  { lunch:[["Chicken Karahi","🍗","Tomato and ginger masala"],["Roti","🫓","Fresh tawa roti"],["Kachumber","🥗","Onion, tomato, cucumber"]],
              dinner:[["Daal Mash","🥣","Slow cooked with butter"],["Bhindi Masala","🌶️","Dry spiced okra"],["Chawal","🍚","Steamed basmati"]] },
  Wednesday:{ lunch:[["Aloo Gosht","🍖","Mutton and potato curry"],["Roti","🫓","Fresh tawa roti"],["Zeera Rice","🍚","Cumin tempered rice"]],
              dinner:[["Chana Pulao","🍛","Chickpea rice, mildly spiced"],["Raita","🥛","Cool yogurt"],["Salad","🥗","Crunchy and fresh"]] },
  Thursday: { lunch:[["Chicken Pulao","🍚","Light yakhni pulao"],["Shami Kabab","🧆","Pan fried, two pieces"],["Raita","🥛","Cool yogurt"]],
              dinner:[["Palak Paneer","🥬","Spinach with soft paneer"],["Daal Tadka","🍲","Smoky garlic tadka"],["Roti","🫓","Soft, fresh from the tawa"]] },
  Friday:   { lunch:[["Special Biryani","🍛","Friday favourite, extra spiced"],["Raita","🥛","Cool yogurt"],["Zarda","🍮","Sweet saffron rice"]],
              dinner:[["Daal Chawal","🍲","Yellow daal with steamed rice"],["Achar Gosht","🍖","Tangy pickle masala"],["Roti","🫓","Fresh tawa roti"]] },
  Saturday: { lunch:[["Chicken Korma","🍗","Creamy yogurt gravy"],["Naan","🫓","Soft tandoori style"],["Salad","🥗","Crunchy and fresh"]],
              dinner:[["Khichdi","🥣","Comfort food with ghee"],["Kadhi Pakora","🍛","Tangy yogurt curry"],["Papad","🥠","Crispy side"]] }
};

const tabsEl = document.getElementById('tabs');
const mealsEl = document.getElementById('meals');

/* Build the list of dishes for one meal column */
function dishes(list){
  return list.map(([n,e,d]) =>
    `<div class="dish"><div class="pic" aria-hidden="true">${e}</div><div><h4>${n}</h4><p>${d}</p></div></div>`).join('');
}
/* Show lunch + dinner for the chosen day and highlight the active tab */
function showDay(day){
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.day === day));
  mealsEl.innerHTML = `<div><h3>Lunch</h3>${dishes(MENU[day].lunch)}</div><div><h3>Dinner</h3>${dishes(MENU[day].dinner)}</div>`;
  mealsEl.classList.remove('fade'); void mealsEl.offsetWidth; mealsEl.classList.add('fade');
}
/* Create tabs, default to today (Sunday falls back to Monday) */
Object.keys(MENU).forEach(day => {
  const b = document.createElement('button');
  b.className = 'tab'; b.dataset.day = day; b.textContent = day; b.setAttribute('role','tab');
  b.onclick = () => showDay(day);
  tabsEl.appendChild(b);
});
const today = new Date().toLocaleDateString('en-US',{weekday:'long'});
showDay(MENU[today] ? today : 'Monday');

/* ===== MOBILE NAV ===== */
const burger = document.getElementById('burger'), links = document.getElementById('links');
burger.onclick = () => burger.setAttribute('aria-expanded', links.classList.toggle('open'));
links.onclick = e => { if(e.target.tagName==='A') links.classList.remove('open'); };

/* Highlight nav link of the section in view */
const navA = [...links.querySelectorAll('a')];
const io = new IntersectionObserver(es => es.forEach(en => {
  if(en.isIntersecting) navA.forEach(a => a.classList.toggle('active', a.getAttribute('href')==='#'+en.target.id));
}), {rootMargin:'-45% 0px -50% 0px'});
['home','menu','how','reviews'].forEach(id => io.observe(document.getElementById(id)));

/* ===== ORDER MODAL ===== */
const overlay = document.getElementById('overlay'), form = document.getElementById('form'), ok = document.getElementById('ok');
let lastFocus;
function openModal(plan){
  lastFocus = document.activeElement;
  form.style.display = 'block'; ok.style.display = 'none'; form.reset();
  document.querySelectorAll('.field').forEach(f => { f.classList.remove('bad'); f.querySelector('.err').textContent=''; });
  if(plan) document.getElementById('plan').value = plan;
  overlay.classList.add('open'); document.body.style.overflow='hidden';
  document.getElementById('name').focus();
}
function closeModal(){ overlay.classList.remove('open'); document.body.style.overflow=''; lastFocus && lastFocus.focus(); }
document.querySelectorAll('[data-order]').forEach(b => b.onclick = () => openModal(b.dataset.plan));
document.getElementById('close').onclick = closeModal;
document.getElementById('done').onclick = closeModal;
overlay.onclick = e => { if(e.target===overlay) closeModal(); };
document.addEventListener('keydown', e => { if(e.key==='Escape' && overlay.classList.contains('open')) closeModal(); });

/* Validation rules: return an error message or '' when valid */
const rules = {
  name:    v => v.trim().length < 3 ? 'Please enter your full name (at least 3 letters).' : '',
  phone:   v => /^(03\d{2}-?\d{7}|\+923\d{9})$/.test(v.replace(/\s/g,'')) ? '' : 'Enter a valid number like 0300-1234567.',
  email:   v => v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email address.' : '',
  plan:    v => v ? '' : 'Please choose a plan.',
  address: v => v.trim().length < 10 ? 'Please enter your full delivery address.' : ''
};
function check(id){
  const el = document.getElementById(id), msg = rules[id](el.value), box = el.closest('.field');
  box.classList.toggle('bad', !!msg); box.querySelector('.err').textContent = msg;
  return !msg;
}
Object.keys(rules).forEach(id => document.getElementById(id).addEventListener('blur', () => check(id)));

form.addEventListener('submit', e => {
  e.preventDefault();
  const valid = Object.keys(rules).map(check).every(Boolean);   // check ALL fields, not just the first bad one
  if(!valid){ form.querySelector('.bad input, .bad select, .bad textarea').focus(); return; }
  /* TODO: send data to your backend here with fetch('/api/orders', {method:'POST', ...}) */
  document.getElementById('okmsg').textContent = `Shukriya ${document.getElementById('name').value.trim()}! We will call you on ${document.getElementById('phone').value} to confirm.`;
  form.style.display = 'none'; ok.style.display = 'block';
});
