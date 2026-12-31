/*************** Icon selection + open ***************/
const icons = Array.from(document.querySelectorAll('.icon'));

icons.forEach(icon => {
  icon.addEventListener('click', () => {
    icons.forEach(i => i.classList.remove('selected'));
    icon.classList.add('selected');
  });

  icon.addEventListener('dblclick', () => {
    const winId = icon.dataset.window;
    const link  = icon.dataset.link;

    if (winId) {
      openWindow(winId);
    } else if (link) {
      window.open(link, "_blank");
    }
  });
});

// Click empty space clears selection
document.addEventListener('click', (e) => {
  if (!e.target.closest('.icon') && !e.target.closest('.window')) {
    icons.forEach(i => i.classList.remove('selected'));
  }
});

/*************** Window helpers ***************/
let zCounter = 1000;
const nextZ = () => ++zCounter;

/*************** PodOS Taskbar Management ***************/

function getTaskbarButton(win) {
  return document.querySelector(
    `.taskbar-app[data-window="${win.id}"]`
  );
}

function updateTaskbarActive() {
  const visibleWindows = [...document.querySelectorAll('.window')]
    .filter(win => !win.hidden && !win.classList.contains('minimized'));

  const topWindow = visibleWindows.sort(
    (a, b) =>
      (parseInt(b.style.zIndex) || 0) -
      (parseInt(a.style.zIndex) || 0)
  )[0];

  document.querySelectorAll('.taskbar-app').forEach(btn => {
    btn.classList.toggle(
      'active',
      !!topWindow && btn.dataset.window === topWindow.id
    );
  });
}

function createTaskbarButton(win) {
  const container = document.getElementById('taskbarApps');

  if (!container || getTaskbarButton(win)) return;

  const title = win.id === 'podplayerWindow'
  ? 'PodPlayer'
  : win.querySelector('.title-bar-text span')?.textContent || win.id;

  const icon = win.querySelector('.title-bar-text img')?.getAttribute('src');

  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'taskbar-app';
  button.dataset.window = win.id;
  button.title = title;

  if (icon) {
    const img = document.createElement('img');
    img.src = icon;
    img.alt = '';
    button.appendChild(img);
  }

  const label = document.createElement('span');
  label.textContent = title;
  button.appendChild(label);

  button.addEventListener('click', () => {
    if (win.classList.contains('minimized') || win.hidden) {
      restoreWindow(win);
    } else if (button.classList.contains('active')) {
      minimizeWindow(win);
    } else {
      win.style.zIndex = String(nextZ());
      updateTaskbarActive();
    }
  });

  container.appendChild(button);
}

function minimizeWindow(win) {
  if (typeof win === 'string') {
    win = document.getElementById(win);
  }

  if (!win) return;

  // Ensure the window has a taskbar button
  createTaskbarButton(win);

  // Hide the window without closing it
  win.classList.add('minimized');
  win.hidden = true;

  // Update active taskbar application
  updateTaskbarActive();
}

function restoreWindow(win) {
  if (typeof win === 'string') {
    win = document.getElementById(win);
  }

  if (!win) return;

  win.classList.remove('minimized');
  win.hidden = false;

  win.style.zIndex = String(nextZ());

  updateTaskbarActive();
}

function removeTaskbarButton(win) {
  getTaskbarButton(win)?.remove();
  updateTaskbarActive();
}

/*************** Maximize / Restore Windows ***************/

function toggleMaximize(win) {
  if (typeof win === 'string') {
    win = document.getElementById(win);
  }

  if (!win) return;

  const isMaximized = win.classList.contains('maximized');

  if (isMaximized) {
    // Restore original window size and position
    win.classList.remove('maximized');

    win.style.left = win.dataset.restoreLeft || '';
    win.style.top = win.dataset.restoreTop || '';
    win.style.width = win.dataset.restoreWidth || '';
    win.style.height = win.dataset.restoreHeight || '';

  } else {
    // Remember the current size and position
    win.dataset.restoreLeft = win.style.left;
    win.dataset.restoreTop = win.style.top;
    win.dataset.restoreWidth = win.style.width;
    win.dataset.restoreHeight = win.style.height;

    // Maximize window
    win.classList.add('maximized');
  }

  // Bring window to front
  win.style.zIndex = String(nextZ());
}

function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;

  // If minimized, restore without changing size or position
  if (win.classList.contains('minimized')) {
  restoreWindow(win);
  return;
}
    
  // Load window iframe only when first opened
  const iframe = win.querySelector('iframe[data-src]');

  if (iframe && !iframe.getAttribute('src')) {
    iframe.src = iframe.dataset.src;
}

  win.removeAttribute('hidden');

  // Set default window position
  positionWindow(win);

  win.style.zIndex = String(nextZ());

  // Create taskbar button
  createTaskbarButton(win);
  updateTaskbarActive();
}

function closeWindow(win) {
  if (typeof win === 'string') {
    win = document.getElementById(win);
  }

 if (!win) return;

// Stop PodPlayer playback when closed
if (win.id === 'podplayerWindow') {
  const frame = document.getElementById('podplayerFrame');
  const title = document.getElementById('podplayerTitle');

  if (frame) {
    frame.removeAttribute('src');
    frame.title = 'PodPlayer Video';
  }

  if (title) title.textContent = 'PodPlayer';

  win.classList.remove('portrait');
}

// Reset window states
win.classList.remove('minimized', 'maximized');

  // Clear custom dimensions and positioning
  win.style.width = '';
  win.style.height = '';
  win.style.left = '';
  win.style.top = '';

  // Clear saved maximize/restore dimensions
  delete win.dataset.restoreLeft;
  delete win.dataset.restoreTop;
  delete win.dataset.restoreWidth;
  delete win.dataset.restoreHeight;

  // Hide the window
  win.hidden = true;

  // Remove application from taskbar
  removeTaskbarButton(win);
}

/*************** Window Controls + Bring-to-Front ***************/

document.querySelectorAll('.window').forEach(win => {

  // Bring window to front when interacting
  function bringToFront() {
    if (win.hidden || win.classList.contains('minimized')) return;

    win.style.zIndex = String(nextZ());
    updateTaskbarActive();
  }

  win.addEventListener('pointerdown', bringToFront);

  // Bring window to front when interacting inside an iframe
  win.querySelectorAll('iframe').forEach(iframe => {

    function attachIframeFocus() {
      try {
        const iframeDoc = iframe.contentDocument;

        if (iframeDoc) {
          iframeDoc.addEventListener('pointerdown', bringToFront, true);
        }
      } catch {
        // External iframe content cannot be accessed
      }
    }

    iframe.addEventListener('load', attachIframeFocus);
    attachIframeFocus();
  });

  // Close buttons
win.querySelectorAll('.close-btn').forEach(btn => {
  btn.addEventListener('click', () => closeWindow(win));
});
  
  // Minimize button
  const minBtn = win.querySelector('.min-btn');

  if (minBtn) {
  minBtn.addEventListener('click', () => {
    minimizeWindow(win);
  });
}
  
  // Maximize / Restore button
  const maxBtn = win.querySelector('.max-btn');

  if (maxBtn) {
    maxBtn.addEventListener('click', () => {
      toggleMaximize(win);
    });
  }

  // Double-click title bar to maximize / restore
  const titleBar = win.querySelector('.title-bar');

  if (titleBar) {
    titleBar.addEventListener('dblclick', (e) => {

      // Don't maximize when double-clicking window controls
      if (e.target.closest('button, .title-bar-controls')) return;

      // Only maximize windows with a maximize button
      if (!win.querySelector('.max-btn')) return;

      toggleMaximize(win);
    });
  }

});

/*************** Make all windows draggable ***************/
function makeDraggable(win, handle) {
  let isDown = false, startX = 0, startY = 0, startL = 0, startT = 0;

 const onPointerDown = (e) => {

  // Don't drag maximized windows
  if (win.classList.contains('maximized')) {
    return;
  }

  // Don't drag when clicking window controls
  if (e.target.closest('button, .title-bar-controls')) {
    return;
  }

    isDown = true;
    win.style.zIndex = String(nextZ());

    const p = e.touches ? e.touches[0] : e;
    startX = p.clientX;
    startY = p.clientY;

    const r = win.getBoundingClientRect();
    startL = r.left;
    startT = r.top;

    // Temporarily disable iframe interaction while dragging
    win.querySelectorAll('iframe').forEach(frame => {
      frame.style.pointerEvents = 'none';
    });

    document.addEventListener('mousemove', onPointerMove);
    document.addEventListener('mouseup', onPointerUp);
    document.addEventListener('touchmove', onPointerMove, { passive: false });
    document.addEventListener('touchend', onPointerUp);

    if (e.cancelable) e.preventDefault();
  };

  const onPointerMove = (e) => {
    if (!isDown) return;

    const p = e.touches ? e.touches[0] : e;

    let newL = startL + (p.clientX - startX);
    let newT = startT + (p.clientY - startY);

    // Keep window within the usable desktop area
    const bounds = getDesktopBounds();
    
    const maxL = bounds.right - win.offsetWidth;
    const maxT = bounds.bottom - win.offsetHeight;

    // Keep the window inside the boundaries when it fits.
    // If it's too large, prioritize keeping its title bar accessible.
  newL = Math.min(
    Math.max(bounds.left, newL),
    Math.max(bounds.left, maxL)
  );
  
  newT = Math.min(
    Math.max(bounds.top, newT),
    Math.max(bounds.top, maxT)
  );

    win.style.left = `${newL}px`;
    win.style.top = `${newT}px`;

    if (e.cancelable) e.preventDefault();
  };

  const onPointerUp = () => {
    isDown = false;

    // Restore iframe interaction when dragging ends
    win.querySelectorAll('iframe').forEach(frame => {
      frame.style.pointerEvents = '';
    });

    document.removeEventListener('mousemove', onPointerMove);
    document.removeEventListener('mouseup', onPointerUp);
    document.removeEventListener('touchmove', onPointerMove);
    document.removeEventListener('touchend', onPointerUp);
  };

  handle.addEventListener('mousedown', onPointerDown);
  handle.addEventListener('touchstart', onPointerDown, { passive: true });
}

// Initialize draggable for every window with a handle
document.querySelectorAll('.window').forEach(win => {
  const handle = win.querySelector('.title-bar');
  if (handle) makeDraggable(win, handle);
});

/* =============================
   Desktop Window Boundaries
   ============================= */

function getDesktopBounds() {
  const margin = 8;
  const taskbar = document.querySelector('.taskbar');

  const taskbarTop = taskbar
    ? taskbar.getBoundingClientRect().top
    : window.innerHeight;

  return {
    left: margin,
    top: margin,
    right: window.innerWidth - margin,
    bottom: taskbarTop - margin
  };
}

/* ===========================================
   Default Window Positioning
   =========================================== */

function positionWindow(win) {
  const bounds = getDesktopBounds();
  const rect = win.getBoundingClientRect();

  const availableWidth = bounds.right - bounds.left;
  const availableHeight = bounds.bottom - bounds.top;

  const freeWidth = Math.max(0, availableWidth - rect.width);
  const freeHeight = Math.max(0, availableHeight - rect.height);

  const isMobile = window.innerWidth <= 768;

  // Default centered position
  let left = bounds.left + freeWidth * 0.5;
  let top = bounds.top + freeHeight * 0.5;

  if (!isMobile) {

    // Reference dimensions of main content windows
    const mainWidth = window.innerWidth * 0.75;
    const mainHeight = window.innerHeight * 0.80;

    const mainLeft = bounds.left + (availableWidth - mainWidth) / 2;
    const mainTop = bounds.top + (availableHeight - mainHeight) / 2;
    const mainRight = mainLeft + mainWidth;

    // Reserve space for desktop icons
    const iconClearance = 120;

     switch (win.id) {

     // About Me — First cascade
      case 'userWindow':
        left -= 16;
        top -= 20;
        break;

      // Portfolio — Default center
      case 'portfolioWindow':
        break;

      // JPG — Third cascade
      case 'jpgWindow':
        left += 16;
        top += 20;
        break;

      // Hire Me — Final cascade
      case 'hireWindow':
        left += 32;
        top += 40;
        break;

      // MP4 — Overlapping the left edge
      case 'mp4Window':
        left = mainLeft - 120;
        top = mainTop + mainHeight * 0.30;
        break;

      // PodPlayer — Above and slightly right of center
      case 'podplayerWindow':
        left = mainLeft + mainWidth * 0.49;
        top = mainTop - 100;
        break;

      // Recycle Bin — Above the left side
      case 'recycleWindow':
        left = mainLeft + 95;
        top = mainTop - 64;
        break;

      // Gaming — Straddling the right edge
      case 'gamingWindow':
        left = mainRight - rect.width * 0.5;
        top = mainTop + (mainHeight - rect.height) / 2;
        break;
    }

    // Prevent windows from covering desktop icons
    left = Math.max(iconClearance, left);
  }

  // Keep windows within desktop boundaries
  left = Math.max(bounds.left, Math.min(left, bounds.right - rect.width));
  top = Math.max(bounds.top, Math.min(top, bounds.bottom - rect.height));

  win.style.left = `${left}px`;
  win.style.top = `${top}px`;
}

/* =============================
   Window Resizing
   ============================= */

function makeResizable(win) {
  const handles = win.querySelectorAll('.resize-handle');

  const minWidth = 350;
  const minHeight = 250;

  handles.forEach(handle => {
    handle.addEventListener('pointerdown', (e) => {
      if (win.classList.contains('maximized')) return;
      if (window.innerWidth <= 768) return;

      e.preventDefault();
      e.stopPropagation();

      const direction = handle.dataset.resize;
      const rect = win.getBoundingClientRect();

      const startX = e.clientX;
      const startY = e.clientY;

      const startWidth = rect.width;
      const startHeight = rect.height;
      const startLeft = rect.left;
      const startTop = rect.top;

      // Keep tracking the pointer even if it leaves the handle
      handle.setPointerCapture(e.pointerId);

      function onPointerMove(event) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        const bounds = getDesktopBounds();

        let width = startWidth;
        let height = startHeight;
        let left = startLeft;
        let top = startTop;

       if (direction.includes('e')) {
          width = Math.max(
            minWidth,
            Math.min(startWidth + dx, bounds.right - startLeft)
          );
        }

        if (direction.includes('s')) {
          height = Math.max(
            minHeight,
            Math.min(startHeight + dy, bounds.bottom - startTop)
          );
        }

         if (direction.includes('w')) {
          const newLeft = Math.max(
            bounds.left,
            Math.min(startLeft + dx, startLeft + startWidth - minWidth)
          );

          width = startWidth + (startLeft - newLeft);
          left = newLeft;
        }

        if (direction.includes('n')) {
          const newTop = Math.max(
            bounds.top,
            Math.min(startTop + dy, startTop + startHeight - minHeight)
          );

          height = startHeight + (startTop - newTop);
          top = newTop;
        }

        win.style.width = `${width}px`;
        win.style.height = `${height}px`;
        win.style.left = `${left}px`;
        win.style.top = `${top}px`;
      }

     function onPointerUp(event) {
      // Explicitly release pointer capture
      if (
        event.type !== 'lostpointercapture' &&
        handle.hasPointerCapture(event.pointerId)
      ) {
        handle.releasePointerCapture(event.pointerId);
      }
      
        // Remove resize event listeners
        handle.removeEventListener('pointermove', onPointerMove);
        handle.removeEventListener('pointerup', onPointerUp);
        handle.removeEventListener('pointercancel', onPointerUp);
        handle.removeEventListener('lostpointercapture', onPointerUp);
      }

      handle.addEventListener('pointermove', onPointerMove);
      handle.addEventListener('pointerup', onPointerUp);
      handle.addEventListener('pointercancel', onPointerUp);
      handle.addEventListener('lostpointercapture', onPointerUp);
    });
  });
}

// Enable resizing for all windows except Gaming
document.querySelectorAll('.window:not(#gamingWindow)')
  .forEach(makeResizable);

/* =======================
   Live XP-style Clock
   ======================= */
function updateClock() {
  const clockEl = document.getElementById("trayClock");
  if (!clockEl) return;

  const now = new Date();
  
  let hours = now.getHours();
  let minutes = now.getMinutes();

  // XP uses 12-hour format with no leading zero
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; 

  // Add leading zero to minutes
  minutes = minutes < 10 ? "0" + minutes : minutes;

  clockEl.textContent = `${hours}:${minutes} ${ampm}`;
}

// Update clock every second
setInterval(updateClock, 1000);
updateClock(); // initial

/*************** PodOS Start Menu ***************/

const startButton = document.getElementById('startButton');
const startMenu = document.getElementById('startMenu');

function openStartMenu() {
  if (!startButton || !startMenu) return;

  startMenu.hidden = false;
  startButton.classList.add('menu-open');
  startButton.setAttribute('aria-expanded', 'true');
}

function closeStartMenu() {
  if (!startButton || !startMenu) return;

  startMenu.hidden = true;
  startButton.classList.remove('menu-open');
  startButton.setAttribute('aria-expanded', 'false');
}

function toggleStartMenu() {
  if (!startMenu) return;

  if (startMenu.hidden) {
    openStartMenu();
  } else {
    closeStartMenu();
  }
}

// Clicking Start toggles the menu
if (startButton && startMenu) {

  startButton.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleStartMenu();
  });

  // Keyboard support: Enter or Space
  startButton.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleStartMenu();
    }
  });

  // Clicking outside the Start menu closes it
  document.addEventListener('click', (e) => {
    if (
      !startMenu.hidden &&
      !startMenu.contains(e.target) &&
      !startButton.contains(e.target)
    ) {
      closeStartMenu();
    }
  });

  // Pressing Escape closes the Start menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !startMenu.hidden) {
      closeStartMenu();
      startButton.focus();
    }
  });
}

/*************** Start Menu Shortcuts ***************/
if (startMenu) {
  startMenu.addEventListener('click', (e) => {

    const shortcut = e.target.closest('.start-menu-item');
    if (!shortcut) return;

    const app = shortcut.dataset.app;
    const link = shortcut.dataset.link;
    const url = shortcut.dataset.url;

    // Open existing PodOS windows
    if (app) {
      openWindow(app);
    }

    // Open standalone HTML pages
    if (link) {
      window.open(link, '_blank');
    }

    // Open external social media profiles
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    // Close Start menu after selecting a shortcut
    if (app || link || url) {
      closeStartMenu();
    }

  });
}

/* ===========================================
   PodPlayer - Video Playback
   =========================================== */

function openPodPlayer({ fileName, provider, videoId, orientation }) {
  const win = document.getElementById('podplayerWindow');
  const frame = document.getElementById('podplayerFrame');
  const title = document.getElementById('podplayerTitle');

  if (!win || !frame || !title) return;

  /* Build Video Embed URL */

  let videoUrl;

  if (provider === 'youtube' && /^[\w-]{11}$/.test(videoId)) {
    videoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  } else if (provider === 'vimeo' && /^\d+$/.test(videoId)) {
    videoUrl = `https://player.vimeo.com/video/${videoId}?autoplay=1`;
  } else {
    return;
  }

  /* Reset Player Window */

  win.classList.remove('minimized', 'maximized', 'portrait');

  win.style.width = '';
  win.style.height = '';

  delete win.dataset.restoreLeft;
  delete win.dataset.restoreTop;
  delete win.dataset.restoreWidth;
  delete win.dataset.restoreHeight;

  /* Set Video Orientation */

  win.classList.toggle('portrait', orientation === 'portrait');

  /* Update Title and Video */

  title.textContent = `${fileName} - PodPlayer`;
  frame.title = fileName;
  frame.src = videoUrl;

  /* Open Player Window */

  openWindow('podplayerWindow');
}


/* ===========================================
   PodPlayer - File Explorer Communication
   =========================================== */

window.addEventListener('message', (event) => {
  const mp4Frame = document.getElementById('mp4Frame');

  if (!mp4Frame) return;

  if (event.origin !== window.location.origin) return;
  if (event.source !== mp4Frame.contentWindow) return;

  if (event.data?.type !== 'openPodPlayer') return;

  const { fileName, provider, videoId, orientation } = event.data;

  if (typeof fileName !== 'string') return;
  if (typeof videoId !== 'string') return;

  openPodPlayer({
    fileName,
    provider,
    videoId,
    orientation
  });
});
