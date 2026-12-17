/* ===========================================
   01. Tab Navigation
   =========================================== */

const tabs = document.querySelectorAll('.xp-tabs .tab');
const sections = document.querySelectorAll('.tab-section');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const targetSection = document.getElementById(tab.dataset.tab);

    if (!targetSection) return;

    tabs.forEach(t => t.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));

    tab.classList.add('active');
    targetSection.classList.add('active');
  });
});


/* ===========================================
   02. Image Lightbox
   =========================================== */

const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');


/* Open Lightbox */

document.querySelectorAll('.gallery img').forEach(img => {
  img.addEventListener('click', () => {
    if (!img.complete || img.naturalWidth === 0) return;

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;

    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  });
});


/* Close Lightbox */

const closeLightbox = () => {
  if (lightbox.hidden) return;

  lightbox.setAttribute('hidden', '');
  document.body.style.overflow = '';

  lightboxImg.removeAttribute('src');
  lightboxImg.alt = '';
};


/* Close by Clicking Background */

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});


/* Close with Escape Key */

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLightbox();
  }
});
