export class Engine {
  constructor(canvas, onUpdate, onRender) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this._rafId = null;
    this._lastTime = 0;
    this._boundLoop = this._loop.bind(this);
    this._boundResize = this.resize.bind(this);
  }

  start() {
    this.resize();
    window.addEventListener('resize', this._boundResize);
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._boundLoop);
  }

  stop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    window.removeEventListener('resize', this._boundResize);
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = window.devicePixelRatio || 1;
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _loop(now) {
    const dt = Math.min((now - this._lastTime) / 1000, 0.1);
    this._lastTime = now;

    this.onUpdate(dt);
    this.onRender(this.ctx, this.canvas.clientWidth, this.canvas.clientHeight);

    this._rafId = requestAnimationFrame(this._boundLoop);
  }
}
