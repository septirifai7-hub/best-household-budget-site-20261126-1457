// HomeLedger boot: builds the navigation and starts the router once the page
// is ready. The site is plain ES modules with no build step and no network
// request: every file it loads sits under app/ beside this one.

import { getState, startApp } from './router.js';

// A handle for automated checks in a browser console: read-only state.
window.HomeLedger = { getState };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
