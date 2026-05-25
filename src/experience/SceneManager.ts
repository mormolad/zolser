import * as THREE from 'three';
import type { CameraRig } from './CameraRig';
import type { PostFX } from './PostFX';

export class SceneManager {
  readonly scene: THREE.Scene;
  readonly renderer: THREE.WebGLRenderer;
  private postFX: PostFX | null = null;
  private animationId = 0;
  private running = true;
  private clock = new THREE.Clock();
  private onTick: ((delta: number) => void) | null = null;

  constructor(canvas: HTMLCanvasElement, isMobile: boolean) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050508);
    this.scene.fog = new THREE.FogExp2(0x050508, 0.045);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(isMobile ? 1.5 : 2, window.devicePixelRatio));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const point = new THREE.PointLight(0x00fff0, 2, 30);
    point.position.set(3, 4, 6);
    this.scene.add(ambient, point);

    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  setPostFX(postFX: PostFX): void {
    this.postFX = postFX;
  }

  setTickCallback(callback: (delta: number) => void): void {
    this.onTick = callback;
  }

  addToScene(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  start(): void {
    const loop = (): void => {
      if (!this.running) return;
      this.animationId = requestAnimationFrame(loop);
      const delta = this.clock.getDelta();
      this.onTick?.(delta);
      this.postFX?.render();
    };
    loop();
  }

  resize(cameraRig: CameraRig): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    cameraRig.resize(w / h);
    this.postFX?.resize(w, h);
  }

  dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.animationId);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.dispose();
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.running = false;
      cancelAnimationFrame(this.animationId);
    } else {
      this.running = true;
      this.clock.getDelta();
      this.start();
    }
  };
}
