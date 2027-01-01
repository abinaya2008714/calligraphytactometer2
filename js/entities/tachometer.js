export class Tachometer {
  constructor() {
    this.speed = 0;
  }

  update(_dt) {
    // Placeholder for stroke speed calculation
  }

  render(ctx, width, height) {
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 228, 223, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  reset() {
    this.speed = 0;
  }
}
