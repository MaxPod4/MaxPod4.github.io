/* ===========================================
   01. Skill Configuration
   =========================================== */

const skills = {
  woodcutting: {
    name: 'Woodcutting',
    video: 'videos/woodcutting.mp4',
    level: 1,
    xp: 0
  },
  fishing: {
    name: 'Fishing',
    video: 'videos/fishing.mp4',
    level: 1,
    xp: 0
  },
  mining: {
    name: 'Mining',
    video: 'videos/mining.mp4',
    level: 1,
    xp: 0
  }
};

const MAX_LEVEL = 99;
const TOTAL_TIME = 600;

let activeSkill = 'woodcutting';

/* ===========================================
   02. Element References
   =========================================== */

const skillVideo = document.getElementById('skill-video');
const skillName = document.getElementById('skill-name');
const skillButtons = document.querySelectorAll('.skill-button');

const currentLevel = document.getElementById('current-level');
const xpFill = document.getElementById('xp-fill');
const xpPercent = document.getElementById('xp-percent');
const skillStatus = document.getElementById('skill-status');

/* ===========================================
   03. XP Progression
   =========================================== */

function getRequiredXP(level) {
  const averageTime = TOTAL_TIME / (MAX_LEVEL - 1);
  const progress = (level - 1) / (MAX_LEVEL - 2);

  return averageTime + (progress - 0.5) * 8;
}

function gainXP(amount) {
  const skill = skills[activeSkill];

  if (skill.level >= MAX_LEVEL) return;

  skill.xp += amount;

  while (
    skill.level < MAX_LEVEL &&
    skill.xp >= getRequiredXP(skill.level)
  ) {
    skill.xp -= getRequiredXP(skill.level);
    skill.level++;
  }

  if (skill.level >= MAX_LEVEL) {
    skill.xp = 0;
  }

  updateInterface();
}

/* ===========================================
   04. Interface Updates
   =========================================== */

function updateInterface() {
  const skill = skills[activeSkill];
  const maxed = skill.level >= MAX_LEVEL;

  const percent = maxed
    ? 100
    : (skill.xp / getRequiredXP(skill.level)) * 100;

  skillName.textContent = skill.name;
  currentLevel.textContent = `Lvl. ${skill.level}`;

  xpFill.style.width = `${percent}%`;
  xpPercent.textContent = `${Math.floor(percent)}%`;

  xpFill.classList.toggle('maxed', maxed);

  skillStatus.textContent = maxed
    ? 'Skill mastered!'
    : 'Grinding XP...';

  skillButtons.forEach(button => {
    const buttonSkill = skills[button.dataset.skill];

    button.querySelector('.skill-level').textContent =
      buttonSkill.level;

    button.classList.toggle(
      'active',
      button.dataset.skill === activeSkill
    );

    button.classList.toggle(
      'maxed',
      buttonSkill.level >= MAX_LEVEL
    );
  });
}

/* ===========================================
   05. Skill Switching
   =========================================== */

function selectSkill(skill) {
  if (!skills[skill] || skill === activeSkill) return;

  advanceXP();

  activeSkill = skill;

  skillVideo.src = skills[skill].video;
  skillVideo.play().catch(() => {});

  updateInterface();
}

/* ===========================================
   06. Event Listeners
   =========================================== */

skillButtons.forEach(button => {
  button.addEventListener('click', () => {
    selectSkill(button.dataset.skill);
  });
});

/* ===========================================
   07. XP Timer and Window Visibility
   =========================================== */

let lastUpdate = performance.now();

function isGamingVisible() {
  if (document.hidden) return false;

  const desktopWindow = window.frameElement?.closest('.window');

  if (!desktopWindow) return true;

  return !desktopWindow.hidden &&
    !desktopWindow.classList.contains('minimized');
}

function advanceXP() {
  const now = performance.now();
  const elapsed = (now - lastUpdate) / 1000;

  lastUpdate = now;

  if (isGamingVisible()) {
    if (skillVideo.paused) {
      skillVideo.play().catch(() => {});
    }

    gainXP(elapsed);
  } else {
    if (!skillVideo.paused) {
      skillVideo.pause();
    }
  }
}

document.addEventListener('visibilitychange', () => {
  lastUpdate = performance.now();

  if (!isGamingVisible()) {
    skillVideo.pause();
  }
});

setInterval(advanceXP, 100);

/* ===========================================
   08. Initialization
   =========================================== */

updateInterface();
