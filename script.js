/* ============================================================
   NITIN SINGH PORTFOLIO — script.js
   All interactive features: loader, cursor, navbar, typed text,
   counters, filters, modals, sliders, lightbox, theme, visitor counter
   ============================================================ */

'use strict';

/* ── LOADER ── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hidden'), 800);
});

/* ── CUSTOM CURSOR ── */
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  cursorFollower.style.left = followerX + 'px';
  cursorFollower.style.top  = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

document.querySelectorAll('a, button, .skill-card, .project-card, .gallery-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('hover');
    cursorFollower.classList.add('hover');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('hover');
    cursorFollower.classList.remove('hover');
  });
});

/* ── NAVBAR ── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const navItems  = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  updateActiveLink();
  toggleBackToTop();
  revealOnScroll();
  triggerCounters();
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navItems.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

function updateActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.getAttribute('id');
  });
  navItems.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

/* ── BACK TO TOP ── */
const backToTop = document.getElementById('backToTop');
function toggleBackToTop() {
  backToTop.classList.toggle('visible', window.scrollY > 400);
}
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── TYPED TEXT ROLES ── */
const roles = [
  'Full Stack Developer',
  'AI Enthusiast',
  'Freelancer',
  'Student Leader',
  'Problem Solver',
  'UI/UX Designer',
];

let roleIndex   = 0;
let charIndex   = 0;
let isDeleting  = false;
const typedEl   = document.getElementById('typedRoles');

function typeRoles() {
  if (!typedEl) return;
  const current = roles[roleIndex];

  if (isDeleting) {
    typedEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typedEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
  }

  if (!isDeleting && charIndex === current.length) {
    isDeleting = true;
    setTimeout(typeRoles, 1800);
    return;
  }
  if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex  = (roleIndex + 1) % roles.length;
    setTimeout(typeRoles, 400);
    return;
  }

  setTimeout(typeRoles, isDeleting ? 50 : 90);
}

setTimeout(typeRoles, 1200);

/* ── REVEAL ON SCROLL ── */
function revealOnScroll() {
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 80) {
      setTimeout(() => el.classList.add('visible'), i * 60);
    }
  });
}
// Initial check
setTimeout(revealOnScroll, 300);

/* ── ANIMATED COUNTERS ── */
let countersStarted = false;

function triggerCounters() {
  if (countersStarted) return;
  const countersSection = document.querySelector('.hero-stats');
  if (!countersSection) return;
  const rect = countersSection.getBoundingClientRect();
  if (rect.top < window.innerHeight) {
    countersStarted = true;
    document.querySelectorAll('.counter').forEach(counter => {
      animateCounter(counter);
    });
  }
}

function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const step     = target / (duration / 16);
  let current    = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target.toLocaleString();
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current).toLocaleString();
    }
  }, 16);
}

// Trigger once on load in case hero is visible
setTimeout(() => { triggerCounters(); revealOnScroll(); }, 500);

/* ── THEME TOGGLE ── */
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
const htmlEl      = document.documentElement;

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio-theme', theme);
  if (theme === 'light') {
    themeIcon.className = 'fas fa-moon';
  } else {
    themeIcon.className = 'fas fa-sun';
  }
}

// Load saved theme
const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ── SKILLS FILTER ── */
const skillFilters = document.querySelectorAll('.skills-filter .filter-btn');
const skillCards   = document.querySelectorAll('.skill-card');

skillFilters.forEach(btn => {
  btn.addEventListener('click', () => {
    skillFilters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    skillCards.forEach(card => {
      const cats = card.dataset.category || '';
      if (filter === 'all' || cats.includes(filter)) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeIn 0.35s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ── PROJECTS FILTER ── */
const projectFilters = document.querySelectorAll('.project-filters .filter-btn');
const projectCards   = document.querySelectorAll('.project-card');

projectFilters.forEach(btn => {
  btn.addEventListener('click', () => {
    projectFilters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      const cat = card.dataset.category || '';
      if (filter === 'all' || cat === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeIn 0.35s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ── GALLERY FILTER ── */
const galleryFilterBtns = document.querySelectorAll('.gallery-filters .filter-btn');
const galleryItems      = document.querySelectorAll('.gallery-item');

galleryFilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    galleryFilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.gfilter;

    galleryItems.forEach(item => {
      const cat = item.dataset.gcat || '';
      if (filter === 'all' || cat === filter) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  });
});

/* ── PROJECT MODAL DATA ── */
const projectData = {
  cornerclub: {
    emoji: '🏟️',
    title: 'CornerClub',
    subtitle: 'Full Stack Sports & Event Booking Platform',
    description: 'A complete sports and event booking platform built with a modern full stack. Features include real-time event booking, secure user authentication, an admin dashboard, and a fully responsive UI.',
    features: [
      'Event creation and real-time booking system',
      'User registration, login, and profile management',
      'Firebase authentication + MySQL data persistence',
      'Admin panel for managing events and users',
      'Fully responsive mobile-first design',
    ],
    tags: ['React', 'Node.js', 'Express', 'MySQL', 'Firebase'],
    github: '#',
    live: '#',
  },
  cakeheaven: {
    emoji: '🎂',
    title: 'Cake Heaven by Priyanka',
    subtitle: 'Business Website for a Cake Store',
    description: 'A beautiful business website for a local cake store. Showcases products in an elegant gallery, handles custom cake orders, and provides easy contact options for customers.',
    features: [
      'Product showcase with a responsive gallery',
      'Custom cake order form with WhatsApp integration',
      'SEO-optimised structure and fast load times',
      'Mobile-first responsive design',
    ],
    tags: ['HTML', 'CSS', 'JavaScript'],
    github: '#',
    live: '#',
  },
  food: {
    emoji: '🍕',
    title: 'Food Ordering Website',
    subtitle: 'QR-Based Restaurant Ordering Platform',
    description: 'A digital ordering platform for restaurants with QR code table ordering. Customers scan a QR code at their table and place orders directly from their phone.',
    features: [
      'QR code generation per table',
      'Real-time order tracking',
      'Menu management for restaurant owners',
      'Payment gateway integration ready',
    ],
    tags: ['React', 'Node.js', 'Express', 'QR Code'],
    github: '#',
    live: '#',
  },
  plantdisease: {
    emoji: '🌿',
    title: 'Plant Leaf Disease Detection',
    subtitle: 'Deep Learning Image Classification',
    description: 'A deep learning project for detecting plant diseases from leaf images using multiple CNN architectures. Compared performance of ResNet, DenseNet, Xception, and InceptionV3.',
    features: [
      'Multi-architecture comparison (ResNet, DenseNet, Xception, InceptionV3)',
      'Trained on a large plant disease dataset',
      'Achieved high accuracy classification',
      'Web interface for real-time prediction',
    ],
    tags: ['Python', 'TensorFlow', 'ResNet', 'DenseNet', 'Deep Learning'],
    github: '#',
    live: null,
  },
  pharmaguard: {
    emoji: '💊',
    title: 'PharmaGuard',
    subtitle: 'Pharmacogenomic Risk Prediction System',
    description: 'Built at the RIFT Hackathon, PharmaGuard predicts medication risk based on a patient\'s genetic profile. Aims to help clinicians personalise treatment plans and reduce adverse drug reactions.',
    features: [
      'Pharmacogenomic data analysis',
      'Drug-gene interaction risk scoring',
      'Patient profile management',
      'Built and demo\'d within 24 hours at RIFT Hackathon',
    ],
    tags: ['Python', 'AI/ML', 'Flask', 'Hackathon'],
    github: '#',
    live: null,
  },
  soil: {
    emoji: '🌱',
    title: 'Soil Testing Device',
    subtitle: 'Arduino-Based Agriculture Technology',
    description: 'An IoT-based soil health monitoring device using Arduino sensors to measure soil pH, moisture, and nutrient levels, providing actionable insights for farmers.',
    features: [
      'Real-time soil pH and moisture sensing',
      'Nutrient level estimation',
      'LCD display for immediate on-field readings',
      'Low-cost agriculture technology solution',
    ],
    tags: ['Arduino', 'C++', 'IoT', 'Agriculture'],
    github: '#',
    live: null,
  },
  transaction: {
    emoji: '💳',
    title: 'Transaction Management GUI',
    subtitle: 'Desktop Application – Java & JavaFX',
    description: 'A desktop GUI application for managing financial transactions. Supports adding, viewing, editing, and deleting transaction records with a clean user interface.',
    features: [
      'CRUD operations for financial transactions',
      'JavaFX-based rich user interface',
      'Data persistence with file I/O',
      'Search and filter transactions by date/type',
    ],
    tags: ['Java', 'JavaFX', 'Eclipse'],
    github: '#',
    live: null,
  },
  chatbot: {
    emoji: '🤖',
    title: 'Chat Bot',
    subtitle: 'JavaScript Chatbot with Google API',
    description: 'A conversational chatbot built with vanilla JavaScript, HTML, and CSS, powered by the Google API for intelligent responses.',
    features: [
      'Natural language conversation interface',
      'Google API integration for AI responses',
      'Typing indicator and smooth animations',
      'Responsive chat bubble UI',
    ],
    tags: ['JavaScript', 'HTML', 'CSS', 'Google API'],
    github: '#',
    live: '#',
  },
  calculator: {
    emoji: '📱',
    title: 'Calculator App',
    subtitle: 'Android Application – Java & Android Studio',
    description: 'A fully functional Android calculator app built in Java with Android Studio, supporting standard arithmetic operations with a clean Material Design UI.',
    features: [
      'Basic and scientific calculations',
      'History of recent calculations',
      'Material Design UI',
      'Smooth button animations',
    ],
    tags: ['Java', 'Android Studio', 'Material Design'],
    github: '#',
    live: null,
  },
};

/* ── MODAL OPEN / CLOSE ── */
const modalOverlay = document.getElementById('projectModal');
const modalBody    = document.getElementById('modalBody');

function openModal(key) {
  const data = projectData[key];
  if (!data) return;

  const liveBtn = data.live
    ? `<a href="${data.live}" target="_blank" class="btn btn-primary btn-sm"><i class="fas fa-external-link-alt"></i> Live Demo</a>`
    : '';

  modalBody.innerHTML = `
    <div class="modal-emoji">${data.emoji}</div>
    <h2>${data.title}</h2>
    <p style="color: var(--blue-light); font-size:0.88rem; font-weight:600; margin-bottom:14px;">${data.subtitle}</p>
    <p>${data.description}</p>
    <h4 style="margin: 16px 0 10px;">Key Features</h4>
    <ul>
      ${data.features.map(f => `<li>${f}</li>`).join('')}
    </ul>
    <div class="modal-tags">
      ${data.tags.map(t => `<span class="tag">${t}</span>`).join('')}
    </div>
    <div style="display:flex; gap:12px; flex-wrap:wrap;">
      <a href="${data.github}" target="_blank" class="btn btn-outline btn-sm"><i class="fab fa-github"></i> View Code</a>
      ${liveBtn}
    </div>
  `;

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeLightbox();
  }
});

/* ── TESTIMONIALS SLIDER ── */
const testimonialCards = document.querySelectorAll('.testimonial-card');
const sliderDots       = document.querySelectorAll('.slider-dots .dot');
let currentTestimonial = 0;
let testimonialTimer   = null;

function showTestimonial(index) {
  testimonialCards.forEach((c, i) => c.classList.toggle('active', i === index));
  sliderDots.forEach((d, i) => d.classList.toggle('active', i === index));
  currentTestimonial = index;
}

function nextTestimonial() {
  showTestimonial((currentTestimonial + 1) % testimonialCards.length);
  resetTestimonialTimer();
}

function prevTestimonial() {
  showTestimonial((currentTestimonial - 1 + testimonialCards.length) % testimonialCards.length);
  resetTestimonialTimer();
}

function goToTestimonial(index) {
  showTestimonial(index);
  resetTestimonialTimer();
}

function resetTestimonialTimer() {
  clearInterval(testimonialTimer);
  testimonialTimer = setInterval(nextTestimonial, 5000);
}

// Auto-play
testimonialTimer = setInterval(nextTestimonial, 5000);

// Touch/swipe support for testimonials
let tsStartX = 0;
const slider = document.getElementById('testimonialsSlider');
if (slider) {
  slider.addEventListener('touchstart', (e) => { tsStartX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    const diff = tsStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? nextTestimonial() : prevTestimonial();
    }
  });
}

/* ── GALLERY LIGHTBOX ── */
const lightbox        = document.getElementById('lightbox');
const lightboxContent = document.getElementById('lightboxContent');

function openLightbox(item) {
  const placeholder = item.querySelector('.gallery-placeholder');
  const icon  = placeholder ? placeholder.querySelector('i') : null;
  const label = placeholder ? placeholder.querySelector('span') : null;
  const img   = item.querySelector('img');

  if (img) {
    lightboxContent.innerHTML = `<img src="${img.src}" alt="${img.alt || 'Gallery'}" style="max-width:90vw; max-height:80vh; border-radius:12px; object-fit:contain;" />`;
  } else {
    lightboxContent.innerHTML = `
      <div style="text-align:center; color:#fff; padding:40px 60px;">
        <div style="font-size:5rem; margin-bottom:16px;">${icon ? icon.className.replace('fas fa-','') !== icon.className ? '🖼️' : '🖼️' : '🖼️'}</div>
        <p style="font-size:1.2rem; opacity:0.8;">${label ? label.textContent : 'Gallery Item'}</p>
        <p style="font-size:0.85rem; opacity:0.5; margin-top:8px;">Add your image to the assets folder to display here.</p>
      </div>`;
  }

  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

/* ── CONTACT FORM ── */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn     = e.target.querySelector('button[type="submit"]');
  const success = document.getElementById('formSuccess');

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled  = true;

  // Simulate send (replace with actual EmailJS / backend call)
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    btn.disabled  = false;
    success.style.display = 'flex';
    e.target.reset();
    setTimeout(() => { success.style.display = 'none'; }, 5000);
  }, 1500);
}

/* ── FOOTER YEAR ── */
const yearEl = document.getElementById('footerYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── VISITOR COUNTER ── */
function updateVisitorCount() {
  const visitorEl = document.getElementById('visitorCount');
  if (!visitorEl) return;

  const storageKey = 'ns-portfolio-visitors';
  let count = parseInt(localStorage.getItem(storageKey) || '0', 10);

  // Increment once per session
  const sessionKey = 'ns-portfolio-visited';
  if (!sessionStorage.getItem(sessionKey)) {
    count++;
    localStorage.setItem(storageKey, count);
    sessionStorage.setItem(sessionKey, '1');
  }

  // Animate the number
  let display = 0;
  const step  = Math.max(1, Math.floor(count / 40));
  const timer = setInterval(() => {
    display = Math.min(display + step, count);
    visitorEl.textContent = display.toLocaleString();
    if (display >= count) clearInterval(timer);
  }, 40);
}

window.addEventListener('load', updateVisitorCount);

/* ── CERTIFICATIONS ADMIN ── */
function toggleAdminCert() {
  const form = document.getElementById('certAdminForm');
  if (form) {
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
    if (form.style.display === 'flex') form.style.flexDirection = 'column';
  }
}

function addCertificate() {
  const pass    = document.getElementById('adminPass')?.value;
  const ADMIN_PASS = 'nitin@admin'; // Change this to your preferred password

  if (pass !== ADMIN_PASS) {
    alert('Incorrect admin password.');
    return;
  }

  const title  = document.getElementById('certTitle')?.value.trim();
  const org    = document.getElementById('certOrg')?.value.trim();
  const date   = document.getElementById('certDate')?.value.trim();
  const file   = document.getElementById('certFile')?.files[0];

  if (!title || !org) {
    alert('Please enter certificate title and organisation.');
    return;
  }

  const certsGrid = document.getElementById('certsGrid');
  const addBtn    = document.getElementById('addCertBtn');

  // Save to localStorage
  const certs = JSON.parse(localStorage.getItem('ns-certs') || '[]');
  const certObj = { title, org, date, fileName: file ? file.name : null };
  certs.push(certObj);
  localStorage.setItem('ns-certs', JSON.stringify(certs));

  // Insert new card before the "add" button
  const card = document.createElement('div');
  card.className = 'cert-card glass reveal';
  card.innerHTML = `
    <div class="cert-icon" style="color:var(--blue)"><i class="fas fa-certificate"></i></div>
    <div class="cert-body">
      <h3>${title}</h3>
      <p>${org}</p>
      <span class="cert-date">${date || ''}</span>
    </div>
    <div class="cert-actions">
      <button class="btn-link"><i class="fas fa-eye"></i> View</button>
      ${file ? `<a href="#" download class="btn-link"><i class="fas fa-download"></i> PDF</a>` : ''}
    </div>
  `;

  certsGrid.insertBefore(card, addBtn);
  setTimeout(() => card.classList.add('visible'), 50);
  toggleAdminCert();

  // Reset form
  ['adminPass','certTitle','certOrg','certDate','certFile'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

// Load saved certs from localStorage on page load
function loadSavedCerts() {
  const certs    = JSON.parse(localStorage.getItem('ns-certs') || '[]');
  const grid     = document.getElementById('certsGrid');
  const addBtn   = document.getElementById('addCertBtn');
  if (!grid || !addBtn || certs.length === 0) return;

  certs.forEach(cert => {
    const card = document.createElement('div');
    card.className = 'cert-card glass';
    card.innerHTML = `
      <div class="cert-icon" style="color:var(--blue)"><i class="fas fa-certificate"></i></div>
      <div class="cert-body">
        <h3>${cert.title}</h3>
        <p>${cert.org}</p>
        <span class="cert-date">${cert.date || ''}</span>
      </div>
      <div class="cert-actions">
        <button class="btn-link"><i class="fas fa-eye"></i> View</button>
      </div>
    `;
    grid.insertBefore(card, addBtn);
  });
}

window.addEventListener('load', loadSavedCerts);

/* ── SMOOTH SCROLL FOR ALL ANCHOR LINKS ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 72; // navbar height
    const top    = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── INTERSECTION OBSERVER (performance-optimised reveal) ── */
const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, i * 60);
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── COUNTER OBSERVER (trigger once when hero-stats enters viewport) ── */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      document.querySelectorAll('.counter').forEach(animateCounter);
      counterObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) counterObserver.observe(heroStats);

/* ── ACTIVE SECTION HIGHLIGHT (initial call) ── */
setTimeout(updateActiveLink, 100);

/* ── PARTICLE BACKGROUND (optional subtle dots) ── */
function createParticles() {
  const hero   = document.querySelector('.hero');
  if (!hero) return;

  for (let i = 0; i < 18; i++) {
    const dot = document.createElement('span');
    dot.style.cssText = `
      position: absolute;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      background: rgba(${Math.random() > 0.5 ? '59,130,246' : '245,158,11'},${Math.random() * 0.4 + 0.1});
      border-radius: 50%;
      top: ${Math.random() * 100}%;
      left: ${Math.random() * 100}%;
      animation: floatParticle ${Math.random() * 8 + 6}s ease-in-out ${Math.random() * 4}s infinite;
      pointer-events: none;
      z-index: 0;
    `;
    hero.querySelector('.hero-bg')?.appendChild(dot);
  }
}

// Add particle keyframes dynamically
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes floatParticle {
    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.4; }
    25%       { transform: translate(${Math.random() * 40 - 20}px, -30px) scale(1.2); opacity: 0.8; }
    75%       { transform: translate(${Math.random() * 40 - 20}px, 20px) scale(0.8); opacity: 0.3; }
  }
`;
document.head.appendChild(styleSheet);
createParticles();

/* ── KEYBOARD ACCESSIBILITY ── */
document.addEventListener('keydown', (e) => {
  // Tab focus visible outline
  if (e.key === 'Tab') document.body.classList.add('keyboard-nav');
});
document.addEventListener('mousedown', () => {
  document.body.classList.remove('keyboard-nav');
});

/* ── PRINT STYLE OVERRIDE ── */
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('.hero-bg, .cursor, .cursor-follower, .back-to-top').forEach(el => {
    el.style.display = 'none';
  });
});
window.addEventListener('afterprint', () => {
  document.querySelectorAll('.hero-bg, .cursor, .cursor-follower, .back-to-top').forEach(el => {
    el.style.display = '';
  });
});

console.log('%c Nitin Singh Portfolio ✦ Built with passion ', 'background:#3b82f6;color:#fff;padding:8px 16px;border-radius:6px;font-size:14px;font-weight:bold;');
