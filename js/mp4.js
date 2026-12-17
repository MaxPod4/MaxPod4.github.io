/* ===========================================
   01. File Explorer Elements
   =========================================== */

const videoFiles = document.querySelectorAll('.video-file');
const fileArea = document.querySelector('.file-area');
const fileStatus = document.getElementById('file-status');


/* ===========================================
   02. File Selection
   =========================================== */

function clearSelection() {
  videoFiles.forEach(file => {
    file.classList.remove('selected');
  });

  fileStatus.textContent = `${videoFiles.length} objects`;
}

function selectFile(file) {
  clearSelection();

  file.classList.add('selected');

  const fileName = file.querySelector('.file-name').textContent;

  fileStatus.textContent = `1 object selected | ${fileName}`;
}

videoFiles.forEach(file => {
  file.addEventListener('click', () => {
    selectFile(file);
  });
});


/* ===========================================
   03. Deselect File
   =========================================== */

fileArea.addEventListener('click', (event) => {
  if (!event.target.closest('.video-file')) {
    clearSelection();
  }
});


/* ===========================================
   04. Open Video File
   =========================================== */

function openVideoFile(file) {
  const fileName = file.querySelector('.file-name').textContent;
  const { provider, videoId, orientation } = file.dataset;

  // Ignore placeholder files without an assigned video
  if (!provider || !videoId) return;

  // Send video information to the PodOS desktop
  window.parent.postMessage({
    type: 'openPodPlayer',
    fileName,
    provider,
    videoId,
    orientation
  }, window.location.origin);
}

videoFiles.forEach(file => {
  file.addEventListener('dblclick', () => {
    openVideoFile(file);
  });
});


/* ===========================================
   05. Initialize File Explorer
   =========================================== */

clearSelection();
