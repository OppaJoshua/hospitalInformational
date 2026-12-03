'use strict';

// ---------- Data ----------
const departments = {
  Cardiology: [
    { name: 'Dr. Amelia Hart', role: 'Cardiologist', time: 'Mon – Fri · 9:00 – 15:00', available: true, image: 'images/doc_amelia.jpg' },
    { name: 'Dr. Liam Carter', role: 'Heart Surgeon', time: 'Tue – Thu · 10:00 – 16:00', available: false, nextSlot: 'Tue 10:00', image: 'images/doc_liam.jpg' },
    { name: 'Dr. Noor Rahman', role: 'Echo Specialist', time: 'Mon – Wed · 8:00 – 13:00', available: true, image: 'images/doc_noor.jpg' }
  ],
  Neurology: [
    { name: 'Dr. Sofia Nguyen', role: 'Neurologist', time: 'Mon – Thu · 9:00 – 14:00', available: true, image: 'images/doc_sofia.jpg' },
    { name: 'Dr. Daniel Brooks', role: 'Neurosurgeon', time: 'Wed – Fri · 11:00 – 17:00', available: true, image: 'images/doc_daniel.jpg' }
  ],
  Pediatrics: [
    { name: 'Dr. Grace Lee', role: 'Pediatrician', time: 'Mon – Sat · 8:00 – 12:00', available: true, image: 'images/doc_grace.jpg' },
    { name: 'Dr. Emma Stone', role: 'Neonatologist', time: 'Mon – Fri · 9:00 – 15:00', available: true, image: 'images/doc_emma.jpg' }
  ],
  Surgery: [
    { name: 'Dr. Marcus Reed', role: 'General Surgeon', time: 'Mon – Fri · 7:00 – 14:00', available: true, image: 'images/doc_marcus.jpg' },
    { name: 'Dr. Priya Patel', role: 'Orthopedic Surgeon', time: 'Tue – Thu · 9:00 – 16:00', available: false, nextSlot: 'Tue 09:00', image: 'images/doc_priya.jpg' }
  ]
};

let activeDept = Object.keys(departments)[0];
let availableOnly = true;

// ---------- Helpers ----------
const $ = (sel) => document.querySelector(sel);

function showToast(message) {
  let toast = $('#toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---------- Departments ----------
function renderTabs() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';
  Object.keys(departments).forEach(dept => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (dept === activeDept ? ' active' : '');
    btn.id = `tab-${dept.toLowerCase()}`;
    btn.textContent = dept;
    btn.addEventListener('click', () => {
      activeDept = dept;
      renderTabs();
      renderDoctors();
    });
    tabs.appendChild(btn);
  });
}

function renderDoctors() {
  const wrap = $('#schedule');
  wrap.innerHTML = '';
  const list = departments[activeDept].filter(doc => !availableOnly || doc.available);

  if (list.length === 0) {
    wrap.innerHTML = `
      <div class="no-docs">
        <p>No doctors currently on duty in this department.</p>
        <button class="btn btn-outline" style="margin-top:12px" onclick="document.getElementById('avail-toggle').click()">View all upcoming specialists</button>
      </div>`;
    return;
  }

  list.forEach((doc, i) => {
    const card = document.createElement('article');
    card.className = 'doc';
    card.style.animationDelay = `${i * 70}ms`;

    const isAvail = doc.available;
    const statusHtml = isAvail
      ? `<span class="doc-status status-available"><span class="pulse-dot"></span> Available Today</span>`
      : `<span class="doc-status status-next"><span class="cal-dot"></span> Next: ${doc.nextSlot || 'Tomorrow'}</span>`;

    const buttonHtml = isAvail
      ? `<button class="btn btn-dark doc-btn">Book appointment</button>`
      : `<button class="btn btn-outline doc-btn">Book next slot</button>`;

    card.innerHTML = `
      <div class="doc-media">
        <img src="${doc.image}" alt="${doc.name}" class="doc-photo" loading="lazy">
        ${statusHtml}
      </div>
      <div class="doc-body">
        <div class="doc-meta">
          <h4 class="doc-name">${doc.name}</h4>
          <span class="doc-role">${doc.role}</span>
        </div>
        <div class="doc-schedule">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>${doc.time}</span>
        </div>
        ${buttonHtml}
      </div>`;

    const btn = card.querySelector('button');
    btn.addEventListener('click', () => openBooking({ dept: activeDept, doctor: doc.name }));

    wrap.appendChild(card);
  });
}

// ---------- Services ----------
const ICONS = {
  emergency: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  neuro: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  child: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  surgery: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
  scan: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'
};
const svg = (key, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;

const services = [
  { id: 'emergency', icon: 'emergency', title: 'Emergency & Trauma', dept: null,
    summary: 'Round-the-clock emergency care with rapid triage and a dedicated trauma team.',
    details: 'Our emergency department is staffed 24 hours a day by board-certified emergency physicians, trauma surgeons and specialist nurses, with direct access to imaging, the operating theatres and intensive care.',
    includes: ['Rapid triage within 10 minutes', 'Trauma and stroke response teams', 'On-site CT and X-ray', 'Ambulance coordination'],
    duration: 'Immediate', hours: '24 / 7', prepare: 'Bring any current medication and an ID. In a life-threatening emergency call +63 2 8123 4567.' },
  { id: 'cardiology', icon: 'heart', title: 'Cardiology', dept: 'Cardiology',
    summary: 'Prevention, diagnosis and treatment of heart and vascular conditions.',
    details: 'From routine heart-health screening to complex interventions, our cardiology team offers a full pathway of care with a modern cardiac cath lab and echo suite.',
    includes: ['ECG, echocardiogram and stress testing', 'Holter and blood-pressure monitoring', 'Angiography and angioplasty', 'Cardiac rehabilitation'],
    duration: '30 – 60 min', hours: 'Mon – Fri', prepare: 'Bring previous ECG or lab results. Avoid caffeine on the day of a stress test.' },
  { id: 'neurology', icon: 'neuro', title: 'Neurology', dept: 'Neurology',
    summary: 'Expert care for headaches, stroke, epilepsy and disorders of the nervous system.',
    details: 'Neurologists and neurosurgeons work together to evaluate and treat conditions of the brain, spine and nerves, supported by EEG, EMG and 3T MRI.',
    includes: ['Neurological examination', 'EEG and nerve conduction studies', 'Stroke and epilepsy clinics', 'Neurosurgical consultation'],
    duration: '45 – 60 min', hours: 'Mon – Fri', prepare: 'Keep a short diary of your symptoms and bring a list of current medicines.' },
  { id: 'pediatrics', icon: 'child', title: 'Pediatrics & Newborn Care', dept: 'Pediatrics',
    summary: 'Gentle, family-centred care from newborns to teenagers.',
    details: 'Our child-friendly clinic provides well-baby checks, immunisation, acute illness care and a level-III neonatal intensive care unit.',
    includes: ['Growth and development checks', 'Vaccination programme', 'Acute illness and allergy care', 'Neonatal intensive care'],
    duration: '20 – 40 min', hours: 'Mon – Sat', prepare: 'Bring your child\'s immunisation record and favourite comfort toy.' },
  { id: 'surgery', icon: 'surgery', title: 'Surgery', dept: 'Surgery',
    summary: 'General, orthopedic and minimally invasive surgery with fast recovery.',
    details: 'Twelve modern operating theatres, robotic-assisted systems and enhanced-recovery protocols help our surgeons deliver safer procedures and shorter hospital stays.',
    includes: ['Pre-operative assessment', 'Laparoscopic and robotic surgery', 'Joint replacement and sports injuries', 'Post-operative physiotherapy'],
    duration: 'Consultation 30 min', hours: 'Mon – Fri', prepare: 'Do not eat or drink before surgery as instructed. Bring imaging and prior reports.' },
  { id: 'diagnostics', icon: 'scan', title: 'Diagnostics & Laboratory', dept: null,
    summary: 'Imaging and laboratory testing with fast, accurate results.',
    details: 'A full-service laboratory and radiology department provide results that guide your doctor\'s decisions, with urgent tests reported within hours.',
    includes: ['MRI, CT, ultrasound and X-ray', 'Blood and urine tests', 'Health-check packages', 'Online result access'],
    duration: '15 – 60 min', hours: 'Mon – Sat · 7:00 – 18:00', prepare: 'Some tests require fasting for 8 hours; water is allowed.' }
];

function renderServices() {
  const grid = $('#service-grid');
  if (!grid) return;
  grid.innerHTML = services.map(s => `
    <button type="button" class="service-card" id="service-${s.id}" data-service="${s.id}">
      <span class="service-icon">${svg(s.icon)}</span>
      <h3>${s.title}</h3>
      <p>${s.summary}</p>
      <span class="service-more">View details →</span>
    </button>`).join('');
}

function openService(id) {
  const s = services.find(x => x.id === id);
  if (!s) return;
  $('#service-body').innerHTML = `
    <span class="service-icon" style="margin-bottom:14px">${svg(s.icon)}</span>
    <h3 id="service-title">${s.title}</h3>
    <p>${s.details}</p>
    <div class="service-detail-meta">
      <div><small>Typical duration</small><b>${s.duration}</b></div>
      <div><small>Availability</small><b>${s.hours}</b></div>
    </div>
    <h4>What is included</h4>
    <ul class="check-list">${s.includes.map(i => `<li>${i}</li>`).join('')}</ul>
    <h4>How to prepare</h4>
    <p>${s.prepare}</p>
    <div class="modal-actions">
      <button type="button" class="btn btn-dark" id="service-book" data-book data-dept="${s.dept || ''}">Book this service</button>
    </div>`;
  openModal('service-modal');
}

// ---------- Modals ----------
function openModal(id) {
  document.querySelectorAll('.modal.open').forEach(m => closeModal(m));
  const m = document.getElementById(id);
  m.classList.add('open');
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  const focusable = m.querySelector('input,select,button:not(.modal-close)');
  if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 50);
}

function closeModal(m) {
  m.classList.remove('open');
  m.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
}

// ---------- Booking ----------
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseSchedule(time) {
  // e.g. 'Mon – Fri · 9:00 – 15:00'
  const d = time.match(/([A-Za-z]{3})\s*–\s*([A-Za-z]{3})/);
  const t = time.match(/(\d{1,2}):(\d{2})\s*–\s*(\d{1,2}):(\d{2})\s*$/);
  const days = [];
  if (d) {
    let i = DAY_NAMES.indexOf(d[1]);
    const end = DAY_NAMES.indexOf(d[2]);
    while (i !== -1 && i <= end) days.push(i++);
  }
  return { days, start: t ? +t[1] * 60 + +t[2] : 540, end: t ? +t[3] * 60 + +t[4] : 960 };
}

function findDoctor(name) {
  for (const dept of Object.keys(departments)) {
    const doc = departments[dept].find(d => d.name === name);
    if (doc) return { ...doc, dept };
  }
  return null;
}

function fmtTime(mins) {
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

function fillDoctors(dept, selected) {
  const sel = $('#f-doctor');
  sel.innerHTML = departments[dept].map(d => `<option value="${d.name}">${d.name} – ${d.role}</option>`).join('');
  if (selected) sel.value = selected;
  fillTimes();
}

function fillTimes() {
  const doc = findDoctor($('#f-doctor').value);
  const { start, end } = parseSchedule(doc.time);
  const slots = [];
  for (let m = start; m + 30 <= end; m += 30) slots.push(fmtTime(m));
  $('#f-time').innerHTML = slots.map(t => `<option value="${t}">${t}</option>`).join('');
}

function openBooking({ dept, doctor } = {}) {
  const form = $('#book-form');
  form.reset();
  $('#form-error').textContent = '';
  form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  $('#book-form-view').hidden = false;
  $('#book-success-view').hidden = true;

  const deptSel = $('#f-dept');
  deptSel.innerHTML = Object.keys(departments).map(d => `<option>${d}</option>`).join('');
  const useDept = dept && departments[dept] ? dept : activeDept;
  deptSel.value = useDept;
  fillDoctors(useDept, doctor);

  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const iso = today.toISOString().slice(0, 10);
  $('#f-date').min = iso;
  $('#f-date').value = iso;
  openModal('book-modal');
}

function submitBooking(e) {
  e.preventDefault();
  const name = $('#f-name'), phone = $('#f-phone'), email = $('#f-email'), date = $('#f-date');
  const err = $('#form-error');
  [name, phone, email, date].forEach(el => el.classList.remove('invalid'));
  const bad = [];
  if (name.value.trim().length < 2) bad.push(name);
  if (!/^[+\d][\d\s()-]{6,}$/.test(phone.value.trim())) bad.push(phone);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) bad.push(email);
  if (!date.value) bad.push(date);
  if (bad.length) {
    bad.forEach(el => el.classList.add('invalid'));
    err.textContent = 'Please check the highlighted fields.';
    bad[0].focus();
    return;
  }

  const doc = findDoctor($('#f-doctor').value);
  const { days } = parseSchedule(doc.time);
  const weekday = new Date(date.value + 'T00:00:00').getDay();
  if (days.length && !days.includes(weekday)) {
    date.classList.add('invalid');
    err.textContent = `${doc.name} sees patients ${doc.time.split('·')[0].trim()}. Please choose another date.`;
    return;
  }

  const ref = 'NAP-' + Date.now().toString(36).toUpperCase().slice(-6);
  const booking = {
    ref, name: name.value.trim(), phone: phone.value.trim(), email: email.value.trim(),
    dept: $('#f-dept').value, doctor: doc.name, date: date.value, time: $('#f-time').value,
    notes: $('#f-notes').value.trim(), createdAt: new Date().toISOString()
  };
  try {
    const all = JSON.parse(localStorage.getItem('naparabang-bookings') || localStorage.getItem('esmering-bookings') || '[]');
    all.push(booking);
    localStorage.setItem('naparabang-bookings', JSON.stringify(all));
  } catch (_) { /* storage unavailable – still show confirmation */ }

  const nice = new Date(booking.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('#s-ref').textContent = ref;
  $('#s-summary').innerHTML = [
    ['Patient', booking.name], ['Doctor', booking.doctor], ['Department', booking.dept],
    ['Date', nice], ['Time', booking.time], ['Location', '128 Rizal Avenue, Metro Manila']
  ].map(([k, v]) => `<div><dt>${k}</dt><dd></dd></div>`).join('');
  [...$('#s-summary').querySelectorAll('dd')].forEach((dd, i) =>
    dd.textContent = [booking.name, booking.doctor, booking.dept, nice, booking.time, '128 Rizal Avenue, Metro Manila'][i]);
  $('#book-form-view').hidden = true;
  $('#book-success-view').hidden = false;
}

document.addEventListener('DOMContentLoaded', () => {
  renderServices();

  document.addEventListener('click', e => {
    const t = e.target;
    const book = t.closest('[data-book]');
    if (book) { openBooking({ dept: book.dataset.dept || undefined }); return; }
    const opener = t.closest('[data-open]');
    if (opener) { openModal(opener.dataset.open); return; }
    const svc = t.closest('[data-service]');
    if (svc) { openService(svc.dataset.service); return; }
    if (t.closest('[data-close]')) {
      const m = t.closest('.modal');
      if (m) closeModal(m);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(closeModal);
  });
  $('#f-dept').addEventListener('change', e => fillDoctors(e.target.value));
  $('#f-doctor').addEventListener('change', fillTimes);
  $('#book-form').addEventListener('submit', submitBooking);
});

// ---------- Gallery carousel ----------
function initCarousel() {
  const root = $('#gallery-carousel');
  if (!root) return;
  const track = $('#gallery-track');
  const slides = [...track.children];
  const dotsWrap = $('#gallery-dots');
  let index = 0, timer = null, startX = 0, dx = 0, dragging = false;

  const perView = () => parseInt(getComputedStyle(root).getPropertyValue('--per-view')) || 1;
  const gap = () => parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 0;
  const maxIndex = () => Math.max(0, slides.length - perView());
  const step = () => slides[0].offsetWidth + gap();

  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'carousel-dot';
      d.setAttribute('aria-label', `Go to slide ${i + 1}`);
      d.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(d);
    }
  }

  function render() {
    track.style.transform = `translateX(${-index * step() + dx}px)`;
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle('active', i === index));
  }

  function go(i) {
    const max = maxIndex();
    index = i > max ? 0 : i < 0 ? max : i;
    dx = 0;
    render();
  }

  function restart() {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => go(index + 1), 4500);
  }

  $('#gallery-prev').addEventListener('click', () => { go(index - 1); restart(); });
  $('#gallery-next').addEventListener('click', () => { go(index + 1); restart(); });

  root.addEventListener('mouseenter', () => clearInterval(timer));
  root.addEventListener('mouseleave', restart);

  root.addEventListener('pointerdown', e => {
    dragging = true; startX = e.clientX; dx = 0;
    track.classList.add('dragging');
    clearInterval(timer);
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    dx = e.clientX - startX;
    render();
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('dragging');
    const moved = dx;
    dx = 0;
    if (Math.abs(moved) > 60) go(index + (moved < 0 ? 1 : -1)); else render();
    restart();
  });

  root.tabIndex = 0;
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { go(index - 1); restart(); }
    if (e.key === 'ArrowRight') { go(index + 1); restart(); }
  });

  let lastPer = perView();
  window.addEventListener('resize', () => {
    if (perView() !== lastPer) { lastPer = perView(); index = 0; buildDots(); }
    render();
  });

  buildDots();
  render();
  restart();
}

document.addEventListener('DOMContentLoaded', initCarousel);

// ---------- Counters ----------
function animateCounter(el) {
  const target = +el.dataset.target;
  const duration = 1600;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---------- Init ----------
function init() {
  renderTabs();
  renderDoctors();
  $('#year').textContent = new Date().getFullYear();

  // availability filter toggle
  const availToggle = $('#avail-toggle');
  if (availToggle) {
    availToggle.addEventListener('click', () => {
      availableOnly = !availableOnly;
      availToggle.classList.toggle('active', availableOnly);
      renderDoctors();
    });
  }

  // mobile menu
  const links = $('#nav-links');
  $('#burger').addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

  // scroll reveal + counters
  document.querySelectorAll('.section').forEach(s => s.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('show');
      e.target.querySelectorAll('[data-target]').forEach(animateCounter);
      io.unobserve(e.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // active nav link on scroll
  const sections = [...document.querySelectorAll('header[id], section[id]')];
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 120;
    const current = sections.filter(s => s.offsetTop <= y).pop();
    links.querySelectorAll('a').forEach(a =>
      a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id));
  });
}

document.addEventListener('DOMContentLoaded', init);
