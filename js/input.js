// معالج موحد: لوحة مفاتيح + لمس
export class Input {
  constructor() {
    this.throttle = 0;
    this.brake = 0;
    this.steer = 0;      // -1 يسار، +1 يمين
    this.handbrake = false;

    this.tGas = false;
    this.tBrake = false;
    this.tLeft = false;
    this.tRight = false;
    this.tHand = false;

    this.keys = {};
    addEventListener('keydown', e => this.keys[e.code] = true);
    addEventListener('keyup',   e => this.keys[e.code] = false);

    this.bindTouch('gas',        v => this.tGas = v);
    this.bindTouch('brake',      v => this.tBrake = v);
    this.bindTouch('steerLeft',  v => this.tLeft = v);
    this.bindTouch('steerRight', v => this.tRight = v);
    this.bindTouch('handbrake',  v => this.tHand = v);
  }

  bindTouch(id, setter) {
    const el = document.getElementById(id);
    if (!el) return;
    const on  = e => { e.preventDefault(); setter(true); };
    const off = e => { e.preventDefault(); setter(false); };
    el.addEventListener('touchstart', on,  {passive:false});
    el.addEventListener('touchend',   off, {passive:false});
    el.addEventListener('touchcancel',off, {passive:false});
    el.addEventListener('mousedown',  on);
    el.addEventListener('mouseup',    off);
    el.addEventListener('mouseleave', off);
  }

  update() {
    const k = this.keys;
    const kGas   = k['ArrowUp']   || k['KeyW'];
    const kBrake = k['ArrowDown'] || k['KeyS'];
    const kLeft  = k['ArrowLeft'] || k['KeyA'];
    const kRight = k['ArrowRight']|| k['KeyD'];
    const kHand  = k['Space'];

    this.throttle = (kGas || this.tGas)     ? 1 : 0;
    this.brake    = (kBrake || this.tBrake) ? 1 : 0;
    this.steer    = ((kRight || this.tRight) ? 1 : 0) - ((kLeft || this.tLeft) ? 1 : 0);
    this.handbrake = !!(kHand || this.tHand);
  }
}
