import * as THREE from 'three';
import { CFG } from './config.js';

export function createCarMesh(color = 0xff3333) {
  const g = new THREE.Group();

  // جسم السيارة
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.6, 4),
    new THREE.MeshStandardMaterial({ color, metalness: .4, roughness: .4 })
  );
  body.position.y = 0.7;
  g.add(body);

  // الكابينة
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.5, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
  );
  cab.position.set(0, 1.2, -0.2);
  g.add(cab);

  // العجلات
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  [[-1,1.2],[1,1.2],[-1,-1.2],[1,-1.2]].forEach(([x,z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI/2;
    w.position.set(x, 0.4, z);
    g.add(w);
  });

  return g;
}

export class Car {
  constructor(scene, color = 0xff3333) {
    this.mesh = createCarMesh(color);
    scene.add(this.mesh);
    this.pos = new THREE.Vector3(0, 0, 0);
    this.angle = 0;      // اتجاه بالراديان
    this.speed = 0;      // متر/ثانية
  }

  update(dt, input) {
    // تسارع/فرامل
    if (input.throttle > 0) this.speed += CFG.car.accel * dt;
    if (input.brake > 0)    this.speed -= CFG.car.brakeDecel * dt;
    if (input.handbrake)    this.speed *= 0.9;

    // احتكاك
    this.speed *= CFG.car.friction;
    if (Math.abs(this.speed) < 0.05) this.speed = 0;

    // حد السرعة
    this.speed = Math.max(-CFG.car.maxSpeed*0.4, Math.min(CFG.car.maxSpeed, this.speed));

    // توجيه (يعتمد على السرعة)
    const steerFactor = Math.min(1, Math.abs(this.speed) / 10);
    this.angle += input.steer * CFG.car.steerSpeed * steerFactor * dt * Math.sign(this.speed || 1);

    // تحريك
    this.pos.x += Math.sin(this.angle) * this.speed * dt;
    this.pos.z += Math.cos(this.angle) * this.speed * dt;

    // تطبيق على mesh
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.angle;
  }

  get state() {
    return {
      x: +this.pos.x.toFixed(2),
      z: +this.pos.z.toFixed(2),
      a: +this.angle.toFixed(2),
      s: +this.speed.toFixed(1),
    };
  }

  applyState(st) {
    this.pos.set(st.x, 0, st.z);
    this.angle = st.a;
    this.speed = st.s;
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.angle;
  }
}
