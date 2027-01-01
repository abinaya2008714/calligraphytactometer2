import { MIN_SPEED_SETTING, MAX_SPEED_SETTING } from './penNib.js';

export class Tachometer {
  constructor(penNib) {
    this.penNib = penNib;
    this.x = 128;
    this.y = 148;
    this.radius = 58;
    this.displayValue = 1.0;
  }

  update(dt) {
    const target = this.penNib ? this.penNib.speedSetting : 1.0;
    this.displayValue += (target - this.displayValue) * (1 - Math.exp(-14 * dt));
  }

  render(ctx) {
    const { x, y, radius } = this;
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const range = MAX_SPEED_SETTING - MIN_SPEED_SETTING;

    ctx.save();
    ctx.translate(x, y);

    // Brass bezel
    ctx.fillStyle = '#201b16';
    ctx.beginPath();
    ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c8a34b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    // Overdrive arc (> 1.20)
    const overdriveRatio = (1.2 - MIN_SPEED_SETTING) / range;
    const overdriveAngle = startAngle + overdriveRatio * (endAngle - startAngle);
    ctx.strokeStyle = '#a8261d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 6, overdriveAngle, endAngle);
    ctx.stroke();

    // Tick marks
    const steps = 9;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + t * (endAngle - startAngle);
      const inner = i % 3 === 0 ? radius - 14 : radius - 10;
      const outer = radius - 3;

      ctx.strokeStyle = '#e6e4df';
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.stroke();
    }

    // Moving needle
    const norm = Math.max(
      0,
      Math.min(1, (this.displayValue - MIN_SPEED_SETTING) / range)
    );
    const needleAngle = startAngle + norm * (endAngle - startAngle);

    ctx.strokeStyle = this.displayValue > 1.2 ? '#e04f44' : '#f2d06b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(
      Math.cos(needleAngle) * (radius - 12),
      Math.sin(needleAngle) * (radius - 12)
    );
    ctx.stroke();

    // Center cap
    ctx.fillStyle = '#c8a34b';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Numeric readout
    ctx.fillStyle = '#e6e4df';
    ctx.font = '600 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.displayValue.toFixed(2)}×`, 0, 26);

    ctx.restore();
  }

  reset() {
    this.displayValue = 1.0;
  }
}
