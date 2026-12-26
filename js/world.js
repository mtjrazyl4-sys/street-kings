import * as THREE from 'three';
import { CFG } from './config.js';

export function createWorld(scene) {
  // السماء
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 100, 350);

  // ضوء
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(50, 100, 30);
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  // الأرض
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(CFG.worldSize, CFG.worldSize),
    new THREE.MeshStandardMaterial({ color: 0x3a5f3a })
  );
  ground.rotation.x = -Math.PI/2;
  scene.add(ground);

  // طرق (شبكة بسيطة)
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
  for (let i = -3; i <= 3; i++) {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(CFG.worldSize, 12), roadMat);
    h.rotation.x = -Math.PI/2;
    h.position.set(0, 0.01, i * 60);
    scene.add(h);

    const v = new THREE.Mesh(new THREE.PlaneGeometry(12, CFG.worldSize), roadMat);
    v.rotation.x = -Math.PI/2;
    v.position.set(i * 60, 0.01, 0);
    scene.add(v);
  }

  // مبانٍ عشوائية
  const buildingMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  for (let i = 0; i < 60; i++) {
    const w = 8 + Math.random() * 15;
    const h = 10 + Math.random() * 40;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), buildingMat);
    b.position.set(
      (Math.random() - 0.5) * CFG.worldSize * 0.8,
      h/2,
      (Math.random() - 0.5) * CFG.worldSize * 0.8
    );
    scene.add(b);
  }
}
