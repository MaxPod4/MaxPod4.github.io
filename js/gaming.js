/* ===========================================
   01. Skill Configuration
   =========================================== */

const skills = {
  woodcutting: {
    name: 'Woodcutting',
    video: 'videos/woodcutting.mp4'
  },
  fishing: {
    name: 'Fishing',
    video: 'videos/fishing.mp4'
  },
  mining: {
    name: 'Mining',
    video: 'videos/mining.mp4'
  }
};

/* ===========================================
   02. Element References
   =========================================== */

const skillVideo = document.getElementById('skill-video');
const skillName = document.getElementById('skill-name');
const skillButtons = document.querySelectorAll('.skill-button');

let activeSkill = 'woodcutting';

/* ===========================================
   03. Skill Switching
   =========================================== */

function selectSkill(skill) {
  if (!skills[skill] || skill === activeSkill) return;

  activeSkill = skill;

  // Update video
  skillVideo.src = skills[skill].video;
  skillVideo.play().catch(() => {});

  // Update skill name
  skillName.textContent = skills[skill].name;

  // Update active button
  skillButtons.forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.skill === skill
    );
  });
}

/* ===========================================
   04. Event Listeners
   =========================================== */

skillButtons.forEach(button => {
  button.addEventListener('click', () => {
    selectSkill(button.dataset.skill);
  });
});
