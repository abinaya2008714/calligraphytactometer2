export class HUD {
  constructor({ onClear, onReset, onSpeedDown, onSpeedUp }) {
    this.speedEl = document.getElementById('readout-speed');
    this.inkEl = document.getElementById('readout-ink');
    this.statusEl = document.getElementById('readout-status');
    this.clearBtn = document.getElementById('btn-clear');
    this.resetBtn = document.getElementById('btn-reset');
    this.speedDownBtn = document.getElementById('btn-speed-down');
    this.speedUpBtn = document.getElementById('btn-speed-up');

    if (this.clearBtn && onClear) {
      this.clearBtn.addEventListener('click', onClear);
    }
    if (this.resetBtn && onReset) {
      this.resetBtn.addEventListener('click', onReset);
    }
    if (this.speedDownBtn && onSpeedDown) {
      this.speedDownBtn.addEventListener('click', onSpeedDown);
    }
    if (this.speedUpBtn && onSpeedUp) {
      this.speedUpBtn.addEventListener('click', onSpeedUp);
    }
  }

  setSpeed(speed) {
    if (this.speedEl) {
      this.speedEl.textContent = Math.round(speed).toString();
    }
  }

  setInk(ink) {
    if (this.inkEl) {
      this.inkEl.textContent = Math.round(ink).toString();
    }
  }

  setStatus(status) {
    if (this.statusEl) {
      this.statusEl.textContent = status;
    }
  }
}
