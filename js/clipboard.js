/* ===========================================
   01. Email Clipboard Functionality
   =========================================== */

document.querySelectorAll('.email-copy').forEach(button => {
  const feedback = button.parentElement.querySelector('.email-feedback');
  const defaultText = feedback.textContent;
  let resetTimer;

  button.addEventListener('click', async () => {
    clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(button.dataset.copyEmail);

      feedback.textContent = '✓ Copied to clipboard!';
      feedback.classList.add('copied');

    } catch (error) {
      feedback.textContent = 'Unable to copy. Please copy manually.';
      feedback.classList.remove('copied');
    }

    resetTimer = setTimeout(() => {
      feedback.textContent = defaultText;
      feedback.classList.remove('copied');
    }, 2000);
  });
});
