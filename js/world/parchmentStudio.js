import { GAME_WIDTH, GAME_HEIGHT } from '../engine/engine.js';

export class ParchmentStudio {
  constructor() {
    this.bounds = {
      minX: 30,
      maxX: GAME_WIDTH - 30,
      minY: 39,
      maxY: GAME_HEIGHT - 39,
    };

    this.solidCircles = [
      { x: 250, y: 84, r: 30 },
      { x: 550, y: 84, r: 30 },
      { x: 850, y: 84, r: 30 },
    ];

    this.solidRects = [
      // Brass shaft linking spoked wheels
      { x: 250, y: 78, w: 600, h: 12 },
      // Ink refill desk & inkwell (lower left)
      { x: 68, y: 508, w: 154, h: 48 },
      { x: 94, y: 484, w: 34, h: 28 },
      // Pressure valve (lower right)
      { x: 896, y: 488, w: 122, h: 46 },
    ];

    this.inkSpills = [
      { x: 340, y: 260, r: 42 },
      { x: 740, y: 370, r: 48 },
    ];

    this.cache = document.createElement('canvas');
    this.cache.width = GAME_WIDTH;
    this.cache.height = GAME_HEIGHT;
    this._buildCache();
  }

  _buildCache() {
    const ctx = this.cache.getContext('2d');
    const w = GAME_WIDTH;
    const h = GAME_HEIGHT;

    this._drawAgedParchment(ctx, w, h);
    this._drawRuledLines(ctx, w, h);
    this._drawCalligraphyFlourishes(ctx, w, h);
    this._drawInkSpills(ctx);
    this._drawWoodenScrollDowels(ctx, w, h);
    this._drawBrassShaftsAndWheels(ctx);
    this._drawThreeRedSeals(ctx);
    this._drawInkRefillDesk(ctx);
    this._drawPressureValve(ctx);
  }

  _drawAgedParchment(ctx, w, h) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 80, w * 0.5, h * 0.5, w * 0.68);
    grad.addColorStop(0, '#f4e7cb');
    grad.addColorStop(0.65, '#ebd6af');
    grad.addColorStop(1, '#cfb080');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle aged speckles
    ctx.fillStyle = 'rgba(110, 78, 42, 0.06)';
    for (let i = 0; i < 180; i++) {
      const x = ((i * 197) % w);
      const y = ((i * 313) % h);
      const r = (i % 3) + 0.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRuledLines(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 88, 52, 0.22)';
    ctx.lineWidth = 1;

    const top = 110;
    const bottom = 445;
    const step = 38;
    for (let y = top; y <= bottom; y += step) {
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(w - 90, y);
      ctx.stroke();
    }

    // Margin vertical rules
    ctx.strokeStyle = 'rgba(155, 65, 50, 0.2)';
    ctx.beginPath();
    ctx.moveTo(90, 90);
    ctx.lineTo(90, 460);
    ctx.moveTo(w - 90, 90);
    ctx.lineTo(w - 90, 460);
    ctx.stroke();
    ctx.restore();
  }

  _drawCalligraphyFlourishes(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(88, 58, 30, 0.35)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const drawCornerFlourish = (cx, cy, sx, sy) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(35, -18, 65, 18, 95, -4);
      ctx.bezierCurveTo(110, -14, 102, -30, 86, -24);
      ctx.moveTo(22, -4);
      ctx.bezierCurveTo(12, 24, 34, 46, 54, 34);
      ctx.stroke();
      ctx.restore();
    };

    drawCornerFlourish(105, 86, 1, 1);
    drawCornerFlourish(w - 105, 86, -1, 1);
    drawCornerFlourish(105, 456, 1, -1);
    drawCornerFlourish(w - 105, 456, -1, -1);
    ctx.restore();
  }

  _drawWoodenScrollDowels(ctx, w, h) {
    const drawDowel = (y) => {
      ctx.save();
      // Drop shadow
      ctx.fillStyle = 'rgba(40, 22, 8, 0.28)';
      ctx.fillRect(24, y + 8, w - 48, 22);

      // Main wooden cylinder
      const woodGrad = ctx.createLinearGradient(0, y, 0, y + 22);
      woodGrad.addColorStop(0, '#5a351c');
      woodGrad.addColorStop(0.35, '#9b643b');
      woodGrad.addColorStop(0.7, '#6f4222');
      woodGrad.addColorStop(1, '#3e2210');
      ctx.fillStyle = woodGrad;
      ctx.fillRect(28, y, w - 56, 22);

      // Turned wooden end caps
      ctx.fillStyle = '#4a2914';
      ctx.fillRect(10, y - 3, 20, 28);
      ctx.fillRect(w - 30, y - 3, 20, 28);

      ctx.strokeStyle = '#2d180a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, y - 3, 20, 28);
      ctx.strokeRect(w - 30, y - 3, 20, 28);
      ctx.restore();
    };

    drawDowel(14);
    drawDowel(h - 36);
  }

  _drawBrassShaftsAndWheels(ctx) {
    ctx.save();

    const wheels = [
      { x: 250, y: 84, r: 28 },
      { x: 550, y: 84, r: 28 },
      { x: 850, y: 84, r: 28 },
    ];

    // Brass shafts linking spoked wheels
    const shaftGrad = ctx.createLinearGradient(0, 78, 0, 90);
    shaftGrad.addColorStop(0, '#8d6e2a');
    shaftGrad.addColorStop(0.45, '#e8c973');
    shaftGrad.addColorStop(1, '#6e5218');
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(wheels[0].x, 79, wheels[2].x - wheels[0].x, 10);
    ctx.strokeStyle = '#4f3a10';
    ctx.lineWidth = 1;
    ctx.strokeRect(wheels[0].x, 79, wheels[2].x - wheels[0].x, 10);

    // Spoked wheels
    for (const wheel of wheels) {
      ctx.save();
      ctx.translate(wheel.x, wheel.y);

      // Rim
      ctx.strokeStyle = '#b9933c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, wheel.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#5a4312';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, wheel.r + 2.5, 0, Math.PI * 2);
      ctx.stroke();

      // Spokes
      ctx.strokeStyle = '#9c782b';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * wheel.r, Math.sin(angle) * wheel.r);
        ctx.stroke();
      }

      // Hub
      ctx.fillStyle = '#e2c168';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5a4312';
      ctx.stroke();

      ctx.restore();
    }

    this._drawLabel(ctx, 'SPOKED WHEEL', wheels[0].x, 48);
    this._drawLabel(ctx, 'BRASS SHAFT', 400, 72);
    ctx.restore();
  }

  _drawThreeRedSeals(ctx) {
    const seals = [
      { x: 965, y: 155, label: 'SEAL I' },
      { x: 965, y: 235, label: 'SEAL II' },
      { x: 965, y: 315, label: 'SEAL III' },
    ];

    for (const seal of seals) {
      ctx.save();
      ctx.translate(seal.x, seal.y);

      ctx.fillStyle = '#a8261d';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f2d9b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();

      // Stylized stamp glyph
      ctx.strokeStyle = '#f5e1c3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, -6);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 7);
      ctx.moveTo(-5, 2);
      ctx.lineTo(5, 2);
      ctx.stroke();

      ctx.restore();
      this._drawLabel(ctx, seal.label, seal.x, seal.y + 32);
    }
  }

  _drawInkRefillDesk(ctx) {
    ctx.save();
    const x = 68;
    const y = 472;

    // Wooden desk surface
    ctx.fillStyle = '#6c4223';
    ctx.fillRect(x, y + 36, 154, 48);
    ctx.strokeStyle = '#3b210e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y + 36, 154, 48);

    // Inkwell bottle
    ctx.fillStyle = '#24222a';
    ctx.fillRect(x + 26, y + 12, 34, 28);
    ctx.fillStyle = '#b9933c';
    ctx.fillRect(x + 33, y + 4, 20, 8);

    // Dip pen / nib resting on desk
    ctx.strokeStyle = '#3e2512';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 78, y + 26);
    ctx.lineTo(x + 136, y + 16);
    ctx.stroke();

    this._drawLabel(ctx, 'INK REFILL DESK', x + 77, y + 70, '#f4e7cb');
    ctx.restore();
  }

  _drawPressureValve(ctx) {
    ctx.save();
    const x = 880;
    const y = 472;

    // Pipe base
    ctx.fillStyle = '#8b6c2a';
    ctx.fillRect(x + 16, y + 46, 122, 16);
    ctx.strokeStyle = '#4a3710';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 16, y + 46, 122, 16);

    // Valve stem
    ctx.fillStyle = '#c8a34b';
    ctx.fillRect(x + 68, y + 20, 18, 26);
    ctx.strokeRect(x + 68, y + 20, 18, 26);

    // Red handwheel
    ctx.strokeStyle = '#a8261d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 48, y + 18);
    ctx.lineTo(x + 106, y + 18);
    ctx.stroke();

    ctx.fillStyle = '#731812';
    ctx.beginPath();
    ctx.arc(x + 77, y + 18, 6, 0, Math.PI * 2);
    ctx.fill();

    this._drawLabel(ctx, 'PRESSURE VALVE', x + 77, y + 78);
    ctx.restore();
  }

  _drawInkSpills(ctx) {
    for (const spill of this.inkSpills) {
      ctx.save();
      ctx.translate(spill.x, spill.y);

      const grad = ctx.createRadialGradient(0, 0, spill.r * 0.2, 0, 0, spill.r);
      grad.addColorStop(0, 'rgba(20, 18, 24, 0.82)');
      grad.addColorStop(0.75, 'rgba(30, 26, 34, 0.68)');
      grad.addColorStop(1, 'rgba(30, 26, 34, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, spill.r, 0, Math.PI * 2);
      ctx.fill();

      this._drawLabel(ctx, 'INK SPILL', 0, spill.r + 12);
      ctx.restore();
    }
  }

  _drawLabel(ctx, text, x, y, color = '#4a3219') {
    ctx.save();
    ctx.font = '600 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  render(ctx) {
    ctx.drawImage(this.cache, 0, 0);
  }
}
