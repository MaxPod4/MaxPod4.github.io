/* ===========================================
   PodOS Portfolio — Image Lightbox
   =========================================== */

document.addEventListener('DOMContentLoaded', () => {

  const lightbox = document.getElementById('lightbox');

  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('img');

  /* Open Lightbox */

  document.querySelectorAll('.project-photo, .project-logo').forEach(img => {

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

});
