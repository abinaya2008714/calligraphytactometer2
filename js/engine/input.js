export class Input {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.keys = new Set();

    this.pointer = {
      active: false,
      x: 0,
      y: 0,
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onWheel = this._handleWheel.bind(this);
    this.wheelDelta = 0;

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    canvas.addEventListener('wheel', this._onWheel, { passive: false });
  }

  _handleKeyDown(e) {
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
    ) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  }

  _handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  _toGameCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    return {
      x: (cssX - this.engine.offsetX) / this.engine.scale,
      y: (cssY - this.engine.offsetY) / this.engine.scale,
    };
  }

  _handlePointerDown(e) {
    const pos = this._toGameCoords(e.clientX, e.clientY);
    this.pointer.active = true;
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
  }

  _handlePointerMove(e) {
    if (!this.pointer.active) return;
    const pos = this._toGameCoords(e.clientX, e.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
  }

  _handlePointerUp() {
    this.pointer.active = false;
  }

  _handleWheel(e) {
    e.preventDefault();
    if (e.deltaY < 0) {
      this.wheelDelta += 1;
    } else if (e.deltaY > 0) {
      this.wheelDelta -= 1;
    }
  }

  consumeWheelSteps() {
    const steps = this.wheelDelta;
    this.wheelDelta = 0;
    return steps;
  }

  getSpeedHoldDirection() {
    let dir = 0;
    if (this.keys.has('KeyQ')) dir -= 1;
    if (this.keys.has('KeyR')) dir += 1;
    return dir;
  }

  getMoveVector() {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { x: dx / len, y: dy / len, active: true };
    }

    return { x: 0, y: 0, active: false };
  }

  isSurging() {
    return this.keys.has('Space');
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
  }
}
