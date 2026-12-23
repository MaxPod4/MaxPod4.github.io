/* ===========================================
   01. File Explorer Elements
   =========================================== */

const deletedFiles = document.querySelectorAll('.deleted-file');
const fileArea = document.querySelector('.file-area');
const fileStatus = document.getElementById('file-status');


/* ===========================================
   02. File Selection
   =========================================== */

function clearSelection() {
  deletedFiles.forEach(file => {
    file.classList.remove('selected');
  });

  fileStatus.textContent = `${deletedFiles.length} objects`;
}

function selectFile(file) {
  clearSelection();

  file.classList.add('selected');

  const fileName = file.querySelector('.file-name span').textContent;

  fileStatus.textContent = `1 object selected | ${fileName}`;
}

deletedFiles.forEach(file => {
  file.addEventListener('click', () => {
    selectFile(file);
  });
});


/* ===========================================
   03. Deselect File
   =========================================== */

fileArea.addEventListener('click', (event) => {
  if (!event.target.closest('.deleted-file')) {
    clearSelection();
  }
});


/* ===========================================
   04. Initialize File Explorer
   =========================================== */

clearSelection();
