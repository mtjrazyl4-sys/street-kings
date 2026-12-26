import * as THREE from 'three';
import { CFG } from './config.js';
import { Input } from './input.js';
import { Car } from './car.js';
import { createWorld } from './world.js';
import { Network } from './network.js';

// ===== إعداد Three.js =====
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // للأجهزة الضعيفة
renderer.setSize(innerWidth, innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 600);
createWorld(scene);

// ===== السيارة =====
const input = new Input();
const myCar = new Car(scene, 0xff3333);

// ===== الشبكة =====
const net = new Network();
const remoteCars = {};   // id -> Car
let lastSend = 0;

net.onRemoteState = (data, fromId) => {
  if (net.isHost) {
    // المضيف يستقبل حالة ضيف -> يبثها للجميع + يحدّث سيارته
    if (!remoteCars[fromId]) remoteCars[fromId] = new Car(scene, 0x33ff55);
    remoteCars[fromId].applyState(data);
    net.broadcast({ id: fromId, ...data });
    // يرسل حالة المضيف للضيف أيضاً
    const c = net.conns.find(c => c.peer === fromId);
    if (c?.open) c.send({ id: 'host', ...myCar.state });
  } else {
    // الضيف يستقبل حالات من المضيف
    if (data.id === 'host') {
      if (!remoteCars.host) remoteCars.host = new Car(scene, 0x3333ff);
      remoteCars.host.applyState(data);
    } else {
      if (!remoteCars[data.id]) remoteCars[data.id] = new Car(scene, 0x33ff55);
      remoteCars[data.id].applyState(data);
    }
  }
};

// ===== أزرار القائمة =====
const menu = document.getElementById('menu');
const status = document.getElementById('status');
const roomInfo = document.getElementById('roomInfo');

document.getElementById('btnCreate').onclick = async () => {
  status.textContent = 'جارٍ إنشاء الغرفة...';
  try {
    const id = await net.createRoom();
    roomInfo.textContent = `رمز الغرفة: ${id}`;
    status.textContent = 'الغرفة جاهزة - شارك الرمز مع أصدقائك';
    menu.style.display = 'none';
  } catch (e) {
    status.textContent = 'فشل: ' + e.message;
  }
};

document.getElementById('btnJoin').onclick = async () => {
  const code = document.getElementById('roomCode').value.trim();
  if (!code) return;
  status.textContent = 'جارٍ الانضمام...';
  try {
    await net.joinRoom(code);
    roomInfo.textContent = `متصل بالغرفة ${code}`;
    status.textContent = 'متصل!';
    menu.style.display = 'none';
  } catch (e) {
    status.textContent = 'فشل: ' + e.message;
  }
};

// ===== حلقة اللعبة =====
const clock = new THREE.Clock();
let lastHud = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  input.update();
  myCar.update(dt, input);

  // كاميرا تتبع
  const back = 10, up = 5;
  camera.position.set(
    myCar.pos.x - Math.sin(myCar.angle) * back,
    up,
    myCar.pos.z - Math.cos(myCar.angle) * back
  );
  camera.lookAt(myCar.pos.x, 1, myCar.pos.z);

  // إرسال الحالة (20 مرة/ثانية)
  const now = performance.now();
  if (now - lastSend > 1000 / CFG.network.tickRate) {
    lastSend = now;
    const st = myCar.state;
    if (net.isHost) net.broadcast({ id: 'host', ...st });
    else net.sendToHost({ id: net.myId, ...st });
  }

  // HUD (10 مرة/ثانية)
  if (now - lastHud > 100) {
    lastHud = now;
    document.getElementById('speed').textContent =
      Math.abs(Math.round(myCar.speed * 3.6)) + ' كم/س';
  }

  renderer.render(scene, camera);
}

// ===== استجابة تغيير الحجم =====
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
