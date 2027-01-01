export const GAME_WIDTH = 1100;
export const GAME_HEIGHT = 620;
export const MAX_DT = 0.05;

export class Engine {
  constructor(canvas, onUpdate, onRender) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUpdate = onUpdate;
    this.onRender = onRender;

    this.cssWidth = 0;
    this.cssHeight = 0;
    this.dpr = 1;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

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

    this.dpr = window.devicePixelRatio || 1;
    this.cssWidth = parent.clientWidth;
    this.cssHeight = parent.clientHeight;

    this.canvas.width = Math.max(1, Math.floor(this.cssWidth * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.cssHeight * this.dpr));

    // Zoom out uniformly when the viewport is smaller than 1100 x 620 game pixels
    this.scale = Math.min(1, this.cssWidth / GAME_WIDTH, this.cssHeight / GAME_HEIGHT);
    this.offsetX = (this.cssWidth - GAME_WIDTH * this.scale) / 2;
    this.offsetY = (this.cssHeight - GAME_HEIGHT * this.scale) / 2;
  }

  _loop(now) {
    const dt = Math.min((now - this._lastTime) / 1000, MAX_DT);
    this._lastTime = now;

    this.onUpdate(dt);

    // Clear full physical canvas, then apply high-DPI + zoom/center transform
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const totalScale = this.dpr * this.scale;
    this.ctx.setTransform(
      totalScale,
      0,
      0,
      totalScale,
      this.dpr * this.offsetX,
      this.dpr * this.offsetY
    );

    this.onRender(this.ctx, GAME_WIDTH, GAME_HEIGHT);

    this._rafId = requestAnimationFrame(this._boundLoop);
  }
}
