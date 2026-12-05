/**
 * Locked-Center Turntable & 3-POV Camera Controller for Football Tycoon Monopoly.
 * Supports:
 *  - 3 POV Modes: '2d' (2D Broadcast), '25d' (2.5D Stadium), 'follow' (Dynamic Follow Turn)
 *  - Smooth Board Rotation (↺ -90°, ↻ +90°, and circular pointer drag around board center)
 *  - Center-Anchored Zoom (0.85x to 1.65x) via wheel or +/-/Reset buttons
 */

export const MIN_ZOOM = 0.85;
export const MAX_ZOOM = 1.65;
export const DEFAULT_ZOOM = 1.0;
export const ZOOM_STEP = 0.15;
export const DRAG_THRESHOLD_PX = 5;
export const POV_MODES = ['2d', '25d', 'follow'];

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

/**
 * Compute base rotation (deg) so a tile's board edge faces the bottom of the screen.
 * 0..9 (bottom) -> 0°, 10..19 (left) -> -90°, 20..29 (top) -> -180°, 30..39 (right) -> 90°
 */
export function getFollowAngleForPosition(position) {
  const pos = ((Number(position) || 0) % 40 + 40) % 40;
  if (pos < 10) return 0;
  if (pos < 20) return -90;
  if (pos < 30) return 180;
  return 90;
}

/**
 * Move from currentDeg to targetBaseDeg along the shortest angular path (<= 180°).
 */
export function shortestRotationTarget(currentDeg, targetBaseDeg) {
  const cur = Number(currentDeg) || 0;
  const delta = (((targetBaseDeg - cur) % 360) + 540) % 360 - 180;
  return Number((cur + delta).toFixed(2));
}

export class BoardCameraController {
  constructor(stageEl, viewportEl, boardEl, options = {}) {
    this.stage = stageEl;
    this.viewport = viewportEl;
    this.board = boardEl;
    this.onCameraChange = typeof options.onCameraChange === 'function' ? options.onCameraChange : null;

    this.povMode = POV_MODES.includes(options.initialPov) ? options.initialPov : '2d';
    this.zoom = DEFAULT_ZOOM;
    this.rotation = 0;

    this._isDragging = false;
    this._dragStartX = 0;
    this._dragStartY = 0;
    this._dragStartAngle = 0;
    this._startRotation = 0;
    this._suppressNextClick = false;
    this._pinchStartDist = 0;
    this._pinchStartZoom = DEFAULT_ZOOM;
    this._pointers = new Map();

    this._bindEvents();
    this.applyTransform(false);
  }

  getStageCenter() {
    if (!this.stage) return { x: 400, y: 350 };
    const rect = this.stage.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }

  applyTransform(animate = true) {
    if (this.stage) {
      this.stage.classList.toggle('is-2d', this.povMode === '2d');
      this.stage.classList.toggle('is-25d', this.povMode === '25d' || this.povMode === 'follow');
      this.stage.classList.toggle('is-follow', this.povMode === 'follow');
      this.stage.dataset.pov = this.povMode;
    }

    if (this.viewport) {
      this.viewport.classList.toggle('is-smooth', animate);
      this.viewport.style.transform = `scale(${this.zoom.toFixed(3)})`;
    }

    if (this.board) {
      this.board.classList.toggle('is-smooth-turn', animate);
      this.board.style.setProperty('--board-rot', `${this.rotation.toFixed(2)}deg`);
      const tiltX = this.povMode === '2d' ? '0deg' : this.povMode === 'follow' ? '26deg' : '32deg';
      const fitScale = this.povMode === '2d' ? '1' : this.povMode === 'follow' ? '0.88' : '0.85';
      this.board.style.setProperty('--board-tilt-x', tiltX);
      this.board.style.setProperty('--board-fit-scale', fitScale);
    }

    if (this.onCameraChange) {
      this.onCameraChange({
        povMode: this.povMode,
        zoom: this.zoom,
        rotation: this.rotation,
      });
    }
  }

  setPovMode(mode) {
    if (!POV_MODES.includes(mode)) return;
    this.povMode = mode;
    if (mode !== 'follow') {
      // Snap cleanly back to cardinal upright or keep user rotation
      this.rotation = shortestRotationTarget(this.rotation, Math.round(this.rotation / 90) * 90);
    }
    this.applyTransform(true);
  }

  cyclePovMode() {
    const idx = POV_MODES.indexOf(this.povMode);
    const next = POV_MODES[(idx + 1) % POV_MODES.length];
    this.setPovMode(next);
    return next;
  }

  followTilePosition(position) {
    if (this.povMode !== 'follow') return;
    const baseAngle = getFollowAngleForPosition(position);
    const nextRot = shortestRotationTarget(this.rotation, baseAngle);
    if (Math.abs(nextRot - this.rotation) > 0.1) {
      this.rotation = nextRot;
      this.applyTransform(true);
    }
  }

  rotateBy(deltaDeg) {
    this.rotation = Number((this.rotation + deltaDeg).toFixed(2));
    this.applyTransform(true);
  }

  rotateLeft() {
    this.rotateBy(-90);
  }

  rotateRight() {
    this.rotateBy(90);
  }

  setZoom(nextZoom, animate = false) {
    const target = clampZoom(nextZoom);
    if (target === this.zoom) return;
    this.zoom = target;
    this.applyTransform(animate);
  }

  zoomIn() {
    this.setZoom(this.zoom + ZOOM_STEP, true);
  }

  zoomOut() {
    this.setZoom(this.zoom - ZOOM_STEP, true);
  }

  resetView() {
    this.zoom = DEFAULT_ZOOM;
    this.rotation = shortestRotationTarget(this.rotation, 0);
    this.applyTransform(true);
  }

  _pointerAngleDeg(clientX, clientY) {
    const center = this.getStageCenter();
    return (Math.atan2(clientY - center.y, clientX - center.x) * 180) / Math.PI;
  }

  _bindEvents() {
    if (!this.stage || !this.viewport) return;

    // Center-anchored mouse wheel zoom
    this.stage.addEventListener(
      'wheel',
      (e) => {
        if (e.target.closest('.camera-hud-bar')) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.setZoom(this.zoom * factor, false);
      },
      { passive: false }
    );

    // Circular drag-to-rotate around center axis (locked center, never drifts off-screen)
    this.stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.camera-hud-bar') || e.target.closest('button')) return;

      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this._pointers.size === 1) {
        this._isDragging = true;
        this._dragStartX = e.clientX;
        this._dragStartY = e.clientY;
        this._dragStartAngle = this._pointerAngleDeg(e.clientX, e.clientY);
        this._startRotation = this.rotation;
        this._suppressNextClick = false;
        this.stage.classList.add('is-dragging');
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
          // Ignore synthetic events
        }
      }
    });

    this.stage.addEventListener('pointermove', (e) => {
      if (!this._pointers.has(e.pointerId)) return;
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this._pointers.size === 2) {
        const pts = [...this._pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.setZoom(this._pinchStartZoom * (dist / this._pinchStartDist), false);
        return;
      }

      if (!this._isDragging) return;
      if (didExceedDragThreshold(this._dragStartX, this._dragStartY, e.clientX, e.clientY)) {
        this._suppressNextClick = true;
      }

      const curAngle = this._pointerAngleDeg(e.clientX, e.clientY);
      const rawDelta = (((curAngle - this._dragStartAngle) % 360) + 540) % 360 - 180;
      this.rotation = Number((this._startRotation + rawDelta).toFixed(2));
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
        this._dragStartAngle = this._pointerAngleDeg(remaining.x, remaining.y);
        this._startRotation = this.rotation;
      }
    };

    this.stage.addEventListener('pointerup', endPointer);
    this.stage.addEventListener('pointercancel', endPointer);

    // Block tile inspection click when pointer dragged > 5px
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
