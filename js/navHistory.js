/**
 * Football Tycoon Monopoly — Browser History & Accidental-Exit Guard
 * Manages title -> lobby -> customize -> game navigation with pushState / popstate
 * and intercepts Back navigation with a confirmation prompt.
 */

const PREVIOUS_SCREEN = {
  lobby: 'title',
  customize: 'lobby',
  game: 'lobby',
};

const GUARDED_SCREENS = new Set(['lobby', 'customize', 'game']);

export function getPreviousScreen(screen) {
  return PREVIOUS_SCREEN[screen] || 'title';
}

export class NavHistoryManager {
  constructor({ onShowConfirm, onApplyScreen, getCurrentScreen } = {}) {
    this.onShowConfirm = onShowConfirm;
    this.onApplyScreen = onApplyScreen;
    this.getCurrentScreen = getCurrentScreen;
    this.activeScreen = 'title';
    this._suppressPopCount = 0;
    this._boundPop = null;
    this._initialized = false;
  }

  init(initialScreen = 'title') {
    this.activeScreen = initialScreen;
    if (typeof window === 'undefined' || !window.history) return;
    try {
      window.history.replaceState({ screen: initialScreen }, '', '');
    } catch {
      // Ignore restricted history contexts
    }

    if (!this._initialized) {
      this._initialized = true;
      this._boundPop = (e) => this._handlePopState(e);
      window.addEventListener('popstate', this._boundPop);
    }
  }

  destroy() {
    if (typeof window !== 'undefined' && this._boundPop) {
      window.removeEventListener('popstate', this._boundPop);
      this._boundPop = null;
      this._initialized = false;
    }
  }

  syncActiveScreen(screen) {
    this.activeScreen = screen || 'title';
  }

  pushScreen(nextScreen) {
    const target = nextScreen || 'title';
    const current = typeof this.getCurrentScreen === 'function' ? this.getCurrentScreen() : this.activeScreen;
    this.activeScreen = target;
    if (target === current) return;
    if (typeof window !== 'undefined' && window.history && typeof window.history.pushState === 'function') {
      try {
        window.history.pushState({ screen: target }, '', '');
      } catch {
        // Ignore restricted history contexts
      }
    }
  }

  requestBack() {
    const current = typeof this.getCurrentScreen === 'function' ? this.getCurrentScreen() : this.activeScreen;
    if (!GUARDED_SCREENS.has(current)) {
      return;
    }
    const target = getPreviousScreen(current);
    this._promptBackConfirmation({ from: current, to: target, triggeredByPopstate: false });
  }

  _handlePopState(event) {
    if (this._suppressPopCount > 0) {
      this._suppressPopCount -= 1;
      return;
    }

    const current = typeof this.getCurrentScreen === 'function' ? this.getCurrentScreen() : this.activeScreen;
    if (!GUARDED_SCREENS.has(current)) {
      const target = event?.state?.screen || 'title';
      this.activeScreen = target;
      this.onApplyScreen?.(target, { from: current, viaHistory: true });
      return;
    }

    const candidate = event?.state?.screen;
    const target = candidate && candidate !== current ? candidate : getPreviousScreen(current);
    this._promptBackConfirmation({ from: current, to: target, triggeredByPopstate: true });
  }

  _promptBackConfirmation({ from, to, triggeredByPopstate }) {
    const confirmGoBack = () => {
      this.activeScreen = to;
      if (!triggeredByPopstate && typeof window !== 'undefined' && window.history) {
        try {
          window.history.replaceState({ screen: to }, '', '');
        } catch {
          // Ignore
        }
      }
      this.onApplyScreen?.(to, { from, viaHistory: triggeredByPopstate });
    };

    const cancelGoBack = () => {
      this.activeScreen = from;
      if (triggeredByPopstate && typeof window !== 'undefined' && window.history) {
        try {
          window.history.pushState({ screen: from }, '', '');
        } catch {
          // Ignore
        }
      }
    };

    if (typeof this.onShowConfirm === 'function') {
      this.onShowConfirm({
        from,
        to,
        onConfirm: confirmGoBack,
        onCancel: cancelGoBack,
      });
    } else {
      confirmGoBack();
    }
  }
}
