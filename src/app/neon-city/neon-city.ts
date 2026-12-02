import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { SceneBus } from '../core/services';

type Three = typeof import('three');

/**
 * Fundo 3D: um corredor neon em wireframe (prédios, pórticos de treliça e piso xadrez que acende).
 * A câmera avança devagar; cada tecla do terminal manda uma onda de luz pelo piso.
 * O three.js é carregado sob demanda para não pesar no carregamento inicial.
 */
@Component({
  selector: 'app-neon-city',
  template: `<canvas #canvas aria-hidden="true"></canvas><div class="crt" aria-hidden="true"></div>`,
  styles: `
    :host { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block;
      filter: drop-shadow(0 0 2px rgba(70, 120, 255, .9)) drop-shadow(0 0 10px rgba(40, 90, 255, .5)); }
    .crt { position: absolute; inset: 0;
      background: repeating-linear-gradient(to bottom, rgba(0, 0, 0, .28) 0 1px, transparent 1px 3px),
        radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0, 0, 0, .8)); }
  `,
})
export class NeonCity {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly bus = inject(SceneBus);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      import('three').then((THREE) => this.start(THREE)).catch(() => {});
    });
  }

  private start(THREE: Three): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: InstanceType<Three['WebGLRenderer']>;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: this.canvas().nativeElement, antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x01020a, 40, 175);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 400);
    let seed = 21;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    /* Cidade em wireframe */
    const L = 96;
    const SPEED = 5;
    const segs: number[] = [];
    const ln = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => segs.push(ax, ay, az, bx, by, bz);

    const building = (x0: number, x1: number, z0: number, z1: number, h: number, face: number) => {
      for (const y of [0, h]) {
        ln(x0, y, z0, x1, y, z0); ln(x0, y, z1, x1, y, z1); ln(x0, y, z0, x0, y, z1); ln(x1, y, z0, x1, y, z1);
      }
      for (const x of [x0, x1]) for (const z of [z0, z1]) ln(x, 0, z, x, h, z);
      for (let y = 3; y < h; y += 3) { ln(face, y, z0, face, y, z1); ln(x0, y, z1, x1, y, z1); }
      for (let z = z1 - 2.5; z > z0; z -= 2.5) ln(face, 0, z, face, h, z);
      for (let x = Math.min(x0, x1) + 2.5; x < Math.max(x0, x1); x += 2.5) ln(x, 0, z1, x, h, z1);
    };
    const tower = (x: number, z: number, h: number) => {
      const s = 0.9;
      const c = [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]];
      c.forEach(([a, b]) => ln(a, 0, b, a, h, b));
      for (let y = 0; y <= h; y += 1.8)
        for (let i = 0; i < 4; i++) {
          const p = c[i], q = c[(i + 1) % 4];
          ln(p[0], y, p[1], q[0], y, q[1]);
          if (y + 1.8 <= h) ln(p[0], y, p[1], q[0], y + 1.8, q[1]);
        }
    };
    const beam = (xa: number, xb: number, y: number, z: number) => {
      const s = 0.9;
      for (const dy of [-s, s]) for (const dz of [-s, s]) ln(xa, y + dy, z + dz, xb, y + dy, z + dz);
      for (let x = xa, k = 0; x < xb; x += 1.8, k++) {
        const nx = Math.min(x + 1.8, xb);
        ln(x, y - s, z - s, x, y + s, z - s); ln(x, y - s, z + s, x, y + s, z + s);
        ln(x, y + s, z - s, x, y + s, z + s); ln(x, y - s, z - s, x, y - s, z + s);
        ln(x, k % 2 ? y - s : y + s, z - s, nx, k % 2 ? y + s : y - s, z - s);
        ln(x, k % 2 ? y - s : y + s, z + s, nx, k % 2 ? y + s : y - s, z + s);
      }
    };
    const block = (off: number) => {
      for (const side of [-1, 1]) {
        let z = 8 + off;
        while (z > off - L + 4) {
          const depth = 8 + rnd() * 14, h = 8 + rnd() * 30, inner = 27 + rnd() * 4, outer = inner + 10 + rnd() * 18;
          const x0 = side * outer, x1 = side * inner;
          building(Math.min(x0, x1), Math.max(x0, x1), z - depth, z, h, x1);
          z -= depth + 2 + rnd() * 3;
        }
      }
      for (const gz of [off - 30, off - 78]) { tower(-21, gz, 22); tower(21, gz, 22); beam(-21, 21, 22, gz); }
    };
    [0, -L, -2 * L].forEach(block);
    const cityGeo = new THREE.BufferGeometry();
    cityGeo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
    const cityMat = new THREE.LineBasicMaterial({ color: 0x2f5bff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const city = new THREE.LineSegments(cityGeo, cityMat);
    scene.add(city);

    /* Piso xadrez */
    const SIZE = 4, COLS = 13, ROWS = 48;
    const tiles = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(SIZE * 0.9, SIZE * 0.9).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
      COLS * ROWS,
    );
    tiles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(tiles);
    const floorSegs: number[] = [];
    for (let c = 0; c <= COLS; c++) { const x = (c - COLS / 2) * SIZE; floorSegs.push(x, 0, 14, x, 0, 14 - ROWS * SIZE); }
    for (let r = 0; r <= ROWS + 1; r++) { const z = 14 - r * SIZE; floorSegs.push((-COLS / 2) * SIZE, 0, z, (COLS / 2) * SIZE, 0, z); }
    const floorGeo = new THREE.BufferGeometry();
    floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(floorSegs, 3));
    const floorLines = new THREE.LineSegments(floorGeo, new THREE.LineBasicMaterial({ color: 0x2440ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(floorLines);

    const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const deep = new THREE.Color(0x0a1aa8), cyan = new THREE.Color(0x22ddff), col = new THREE.Color(), m = new THREE.Matrix4();
    const ripples: { x: number; z: number; t0: number; amp: number }[] = [];
    let now = 0, energy = 0, lastSmall = 0, mx = 0, my = 0;

    const wave = (x: number, amp: number) => {
      if (reduce) return;
      ripples.push({ x, z: 4, t0: now, amp });
      if (ripples.length > 10) ripples.shift();
      energy = Math.min(1, energy + amp * 0.5);
    };
    const keySub = this.bus.key$.subscribe((key) => {
      if (key === 'Enter') return wave(0, 1);
      if (!key || (key.length !== 1 && key !== 'Backspace')) return;
      if (now - lastSmall < 0.07) return;
      lastSmall = now;
      wave((Math.random() - 0.5) * 40, 0.35);
    });
    const ingestSub = this.bus.ingest$.subscribe(() => wave(0, 1.3));

    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    };
    const onMove = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    addEventListener('resize', resize);
    addEventListener('pointermove', onMove, { passive: true });
    resize();

    let raf = 0;
    const frame = (ms: number) => {
      const time = ms / 1000;
      now = time;
      const travel = reduce ? 0 : time * SPEED;
      city.position.z = travel % L;
      const fOff = travel % (2 * SIZE), loops = Math.floor(travel / (2 * SIZE));
      floorLines.position.z = travel % SIZE;
      energy *= 0.94;
      cityMat.color.setRGB(0.18 + energy * 0.5, 0.36 + energy * 0.4, 1, THREE.SRGBColorSpace);

      let i = 0;
      for (let r = 0; r < ROWS; r++) {
        const z = 14 - SIZE / 2 - r * SIZE + fOff, wr = r - 2 * loops;
        for (let c = 0; c < COLS; c++, i++) {
          const x = (c - COLS / 2 + 0.5) * SIZE;
          const checker = (c + r) % 2 === 0, h = hash(c, wr);
          let b = checker ? (h > 0.3 ? 0.32 + h * 0.35 : 0.1) : 0.03;
          if (checker && h > 0.3 && !reduce) b += Math.sin(time * 1.6 + h * 40) * 0.08;
          for (const rp of ripples) {
            const t = time - rp.t0;
            if (t < 0 || t > 4) continue;
            const w = Math.hypot(x - rp.x, z - rp.z) - t * 34;
            b += rp.amp * Math.exp(-w * w * 0.012) * Math.exp(-t * 0.9) * 0.9;
          }
          b *= Math.max(0.15, 1 - r / ROWS);
          col.copy(deep).lerp(cyan, Math.min(1, b * 1.4)).multiplyScalar(Math.min(1.2, b * 1.6));
          tiles.setColorAt(i, col);
          m.makeTranslation(x, 0.02, z);
          tiles.setMatrixAt(i, m);
        }
      }
      tiles.instanceMatrix.needsUpdate = true;
      if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;

      camera.position.set(mx * 5, 6.5 - my * 2.5, 20);
      camera.lookAt(mx * 2, 7, -60);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      keySub.unsubscribe();
      ingestSub.unsubscribe();
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      renderer.dispose();
    });
  }
}
