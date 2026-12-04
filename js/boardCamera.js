/**
 * Interactive Pan & Zoom Camera Controller for the Football Tycoon Monopoly board.
 * Attaches GPU-accelerated translate3d + scale controls to #boardViewport inside #boardStage,
 * keeping 2.5D tabletop perspective transforms separate on #monopolyBoard.
 */

export const MIN_ZOOM = 0.65;
export const MAX_ZOOM = 1.85;
export const DEFAULT_ZOOM = 1.0;
export const ZOOM_STEP = 0.15;
export const DRAG_THRESHOLD_PX = 5;

export function clampZoom(value, min = MIN_ZOOM, max = MAX_ZOOM) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_ZOOM;
  return Math.min(max, Math.max(min, Number(num.toFixed(4))));
}

export function didExceedDragThreshold(startX, startY, endX, endY, threshold = DRAG_THRESHOLD_PX) {
  const dx = endX - startX;
  const dy = endY - startY;
  return Math.hypot(dx, dy) > threshold;
}

export class BoardCameraController {
  constructor(stageEl, viewportEl, options = {}) {
    this.stage = stageEl;
    this.viewport = viewportEl;
    this.onZoomChange = typeof options.onZoomChange === 'function' ? options.onZoomChange : null;

    this.panX = 0;
    this.panY = 0;
    this.zoom = DEFAULT_ZOOM;

    this._pointers = new Map();
    this._isDragging = false;
    this._dragStartX = 0;
    this._dragStartY = 0;
    this._panStartX = 0;
    this._panStartY = 0;
    this._suppressNextClick = false;
    this._pinchStartDist = 0;
    this._pinchStartZoom = DEFAULT_ZOOM;
    this._resetTimer = null;

    this._bindEvents();
    this.applyTransform(false);
  }

  getMaxPan() {
    if (!this.stage) return { x: 320, y: 260 };
    const rect = this.stage.getBoundingClientRect();
    const scaleFactor = Math.max(1, this.zoom);
    return {
      x: Math.max(220, rect.width * 0.45 * scaleFactor),
      y: Math.max(180, rect.height * 0.45 * scaleFactor),
    };
  }

  clampPan(x, y) {
    const max = this.getMaxPan();
    return {
      x: Math.min(max.x, Math.max(-max.x, x)),
      y: Math.min(max.y, Math.max(-max.y, y)),
    };
  }

  applyTransform(animate = false) {
    if (!this.viewport) return;
    if (animate) {
      this.viewport.classList.add('is-resetting');
      clearTimeout(this._resetTimer);
      this._resetTimer = setTimeout(() => {
        this.viewport?.classList.remove('is-resetting');
      }, 340);
    } else {
      this.viewport.classList.remove('is-resetting');
    }

    const clamped = this.clampPan(this.panX, this.panY);
    this.panX = clamped.x;
    this.panY = clamped.y;

    this.viewport.style.transform = `translate3d(${this.panX.toFixed(1)}px, ${this.panY.toFixed(1)}px, 0) scale(${this.zoom.toFixed(3)})`;
    if (this.onZoomChange) {
      this.onZoomChange(this.zoom);
    }
  }

  zoomBy(delta, animate = true) {
    this.setZoom(this.zoom + delta, animate);
  }

  setZoom(nextZoom, animate = false, focalClientX = null, focalClientY = null) {
    const prevZoom = this.zoom;
    const targetZoom = clampZoom(nextZoom);
    if (targetZoom === prevZoom) return;

    if (focalClientX !== null && focalClientY !== null && this.stage) {
      const rect = this.stage.getBoundingClientRect();
      const offsetX = focalClientX - (rect.left + rect.width / 2);
      const offsetY = focalClientY - (rect.top + rect.height / 2);
      const ratio = targetZoom / prevZoom;
      this.panX = offsetX - (offsetX - this.panX) * ratio;
      this.panY = offsetY - (offsetY - this.panY) * ratio;
    }

    this.zoom = targetZoom;
    this.applyTransform(animate);
  }

  zoomIn() {
    this.zoomBy(ZOOM_STEP, true);
  }

  zoomOut() {
    this.zoomBy(-ZOOM_STEP, true);
  }

  resetView() {
    this.panX = 0;
    this.panY = 0;
    this.zoom = DEFAULT_ZOOM;
    this.applyTransform(true);
  }

  _bindEvents() {
    if (!this.stage || !this.viewport) return;

    // Prevent wheel page scroll & zoom around cursor
    this.stage.addEventListener(
      'wheel',
      (e) => {
        if (e.target.closest('.camera-hud-bar')) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.setZoom(this.zoom * factor, false, e.clientX, e.clientY);
      },
      { passive: false }
    );

    this.stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.camera-hud-bar') || e.target.closest('button')) return;

      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this._pointers.size === 1) {
        this._isDragging = true;
        this._dragStartX = e.clientX;
        this._dragStartY = e.clientY;
        this._panStartX = this.panX;
        this._panStartY = this.panY;
        this._suppressNextClick = false;
        this.stage.classList.add('is-dragging');
        this.viewport.classList.remove('is-resetting');
      } else if (this._pointers.size === 2) {
        this._isDragging = false;
        this._suppressNextClick = true;
        const pts = [...this._pointers.values()];
        this._pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this._pinchStartZoom = this.zoom;
      }

      if (this.stage.setPointerCapture) {
        try {
          this.stage.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic events without active pointer
        }
      }
    });

    this.stage.addEventListener('pointermove', (e) => {
      if (!this._pointers.has(e.pointerId)) return;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this._pointers.size === 2) {
        const pts = [...this._pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const nextZoom = this._pinchStartZoom * (dist / this._pinchStartDist);
        this.setZoom(nextZoom, false, midX, midY);
        return;
      }

      if (!this._isDragging) return;
      if (didExceedDragThreshold(this._dragStartX, this._dragStartY, e.clientX, e.clientY)) {
        this._suppressNextClick = true;
      }
      const dx = e.clientX - this._dragStartX;
      const dy = e.clientY - this._dragStartY;
      this.panX = this._panStartX + dx;
      this.panY = this._panStartY + dy;
      this.applyTransform(false);
    });

    const endPointer = (e) => {
      this._pointers.delete(e.pointerId);
      if (this._pointers.size < 2) {
        this._pinchStartDist = 0;
      }
      if (this._pointers.size === 0) {
        this._isDragging = false;
        this.stage.classList.remove('is-dragging');
      } else if (this._pointers.size === 1) {
        const remaining = [...this._pointers.values()][0];
        this._isDragging = true;
        this._dragStartX = remaining.x;
        this._dragStartY = remaining.y;
        this._panStartX = this.panX;
        this._panStartY = this.panY;
      }
    };

    this.stage.addEventListener('pointerup', endPointer);
    this.stage.addEventListener('pointercancel', endPointer);

    // Block accidental tile inspection clicks right after a drag (> 5px)
    this.stage.addEventListener(
      'click',
      (e) => {
        if (!this._suppressNextClick) return;
        this._suppressNextClick = false;
        if (e.target.closest('.camera-hud-bar')) return;
        e.stopPropagation();
        e.preventDefault();
      },
      { capture: true }
    );
  }
}
