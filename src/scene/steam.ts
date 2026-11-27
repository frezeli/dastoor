import * as THREE from 'three';
import { puffTexture } from './textures';

interface Puff {
  sprite: THREE.Sprite;
  age: number;
  life: number;
  v: THREE.Vector3;
  size: number;
  grow: number;
}

/** Steam and smoke as flat painted puffs. */
export class Steam {
  group = new THREE.Group();
  private pool: Puff[] = [];
  private next = 0;

  constructor(count = 90) {
    const map = puffTexture();
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, rotation: (i * 2.399) % 6.283 });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.group.add(sprite);
      this.pool.push({ sprite, age: 0, life: 0, v: new THREE.Vector3(), size: 1, grow: 1 });
    }
  }

  emit(p: THREE.Vector3, v: THREE.Vector3, size: number, grow: number, life: number, tint = 0xffffff): void {
    const puff = this.pool[this.next];
    this.next = (this.next + 1) % this.pool.length;
    puff.sprite.material.color.setHex(tint);
    puff.sprite.position.copy(p);
    puff.sprite.visible = true;
    puff.v.copy(v);
    puff.age = 0;
    puff.life = life;
    puff.size = size;
    puff.grow = grow;
  }

  update(dt: number): void {
    for (const p of this.pool) {
      if (!p.sprite.visible) continue;
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1) {
        p.sprite.visible = false;
        continue;
      }
      p.sprite.position.addScaledVector(p.v, dt);
      p.v.multiplyScalar(1 - 0.5 * dt);
      p.v.y += 0.5 * dt;
      const s = p.size + p.grow * Math.sqrt(k);
      p.sprite.scale.set(s, s, 1);
      const fadeIn = Math.min(1, k * 10);
      const fadeOut = 1 - Math.max(0, (k - 0.55) / 0.45);
      p.sprite.material.opacity = fadeIn * fadeOut * 0.96;
    }
  }
}
