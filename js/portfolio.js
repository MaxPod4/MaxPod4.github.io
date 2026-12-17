/* ===========================================
   PodOS Portfolio — Image Lightbox
   =========================================== */

document.addEventListener('DOMContentLoaded', () => {

  const lightbox = document.getElementById('lightbox');

  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('img');

  if (!lightboxImg) return;

  let activeImage = null;
  let previousOverflow = '';

  /* Open Lightbox */

  const openLightbox = (img) => {

    if (!img.complete || img.naturalWidth === 0) return;
    if (!lightbox.hidden) return;

    activeImage = img;

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;

    previousOverflow = document.body.style.overflow;

    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    lightbox.focus();

  };

  /* Close Lightbox */

  const closeLightbox = () => {

    if (lightbox.hidden) return;

    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = previousOverflow;

    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';

    if (activeImage) {
      activeImage.focus({ preventScroll: true });
      activeImage = null;
    }

  };

  /* Image Interaction */

  document.querySelectorAll('.project-photo, .project-logo').forEach(img => {

    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Enlarge ${img.alt}`);

    img.addEventListener('click', () => {
      openLightbox(img);
    });

    img.addEventListener('keydown', (event) => {

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(img);
      }

    });

  });

  /* Close by Clicking Background */

  lightbox.addEventListener('click', (event) => {

    if (event.target === lightbox) {
      closeLightbox();
    }

  });

  /* Lightbox Keyboard Controls */

  lightbox.addEventListener('keydown', (event) => {

    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    }

    if (event.key === 'Tab') {
      event.preventDefault();
    }

  });

});
