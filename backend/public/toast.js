// Enhanced toast utility using Tailwind classes (appearance improvements)
(function() {
  function ensureContainer() {
    let c = document.getElementById('toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'toast-container';
      c.style.zIndex = 9999;
      c.className = 'fixed top-6 right-6 flex flex-col gap-3 items-end pointer-events-none';
      document.body.appendChild(c);
    }
    return c;
  }

  function iconFor(type) {
    const icons = {
      success: '<svg class="w-5 h-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15l-4.121-4.121a1 1 0 011.414-1.415L8.414 12.586l7.879-7.879a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>',
      error: '<svg class="w-5 h-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11V5a1 1 0 10-2 0v2a1 1 0 002 0zm-1 4a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/></svg>',
      warn: '<svg class="w-5 h-5 text-black" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8.257 3.099c.765-1.36 2.72-1.36 3.485 0l5.454 9.692c.75 1.333-.213 2.999-1.742 2.999H4.545c-1.529 0-2.492-1.666-1.742-2.999L8.257 3.1zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-7a1 1 0 00-.993.883L9 7v4a1 1 0 001.993.117L11 11V7a1 1 0 00-1-1z"/></svg>',
      info: '<svg class="w-5 h-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zM9 9a1 1 0 102 0v4a1 1 0 10-2 0V9zm1-3a1 1 0 100 2 1 1 0 000-2z"/></svg>'
    };
    return icons[type] || icons.info;
  }

  function createToast(message, type) {
    const container = ensureContainer();
    const map = {
      success: 'bg-green-600 text-white',
      error: 'bg-red-600 text-white',
      warn: 'bg-yellow-300 text-black',
      info: 'bg-indigo-600 text-white'
    };
    const classes = map[type] || map.info;

    const el = document.createElement('div');
    el.className = `pointer-events-auto flex items-start gap-3 ${classes} px-4 py-3 rounded-xl shadow-lg max-w-xs w-80 break-words`;
    el.style.opacity = '0';
    el.style.transform = 'translateX(12px)';

    // Icon + message
    const iconWrap = document.createElement('div');
    iconWrap.className = 'flex-shrink-0 mt-0.5';
    iconWrap.innerHTML = iconFor(type);

    const textWrap = document.createElement('div');
    textWrap.className = 'text-sm';
    textWrap.innerHTML = `<div class="font-medium mb-0">${message}</div>`;

    // Progress bar
    const progress = document.createElement('div');
    progress.className = 'h-1 bg-white/40 rounded-b-xl mt-2';
    progress.style.width = '100%';
    progress.style.transition = 'width 3500ms linear';

    const content = document.createElement('div');
    content.className = 'flex flex-col w-full';
    content.appendChild(textWrap);
    content.appendChild(progress);

    el.appendChild(iconWrap);
    el.appendChild(content);
    container.appendChild(el);

    // animate in
    requestAnimationFrame(() => {
      el.style.transition = 'opacity 220ms ease, transform 220ms ease';
      el.style.opacity = '1';
      el.style.transform = 'translateX(0)';
    });

    // start progress
    requestAnimationFrame(() => {
      progress.style.width = '0%';
    });

    // add close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'ml-2 self-start -mr-2 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white';
    closeBtn.setAttribute('aria-label', 'Fechar');
    closeBtn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    closeBtn.style.cursor = 'pointer';
    closeBtn.addEventListener('click', () => {
      try {
        clearTimeout(el._timeoutId);
      } catch (e) {}
      try { el.remove(); } catch (e) {}
    });
    // allow click on close
    closeBtn.style.pointerEvents = 'auto';
    el.appendChild(closeBtn);

    // remove after timeout (store id for manual close)
    const tid = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(12px)';
      setTimeout(() => {
        try { el.remove(); } catch (e) {}
      }, 260);
    }, 3600);
    el._timeoutId = tid;
  }

  window.showToast = function(message, type='info') {
    try {
      if (!document.body) {
        document.addEventListener('DOMContentLoaded', () => createToast(message, type));
        return;
      }
      createToast(message, type);
    } catch (err) {
      console.error('showToast error:', err, message);
    }
  };
})();
