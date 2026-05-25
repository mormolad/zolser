import { projects } from '../data/projects';
import { redirectIfNoWebGL } from '../shared/webglCheck';
import { showReducedMotionBanner } from '../shared/prefersReducedMotion';
import { CameraRig } from './CameraRig';
import { Hypercube } from './Hypercube';
import { PostFX } from './PostFX';
import { SceneManager } from './SceneManager';
import { ScrollDirector } from './ScrollDirector';

function isMobile(): boolean {
  return window.matchMedia('(max-width: 768px)').matches;
}

export class App {
  private sceneManager: SceneManager;
  private cameraRig: CameraRig;
  private hypercube: Hypercube;
  private scrollDirector: ScrollDirector;
  private postFX: PostFX;

  constructor(canvas: HTMLCanvasElement) {
    const mobile = isMobile();
    this.sceneManager = new SceneManager(canvas, mobile);
    this.cameraRig = new CameraRig(window.innerWidth / window.innerHeight, mobile);
    this.hypercube = new Hypercube(3, mobile ? 512 : 1024);
    this.scrollDirector = new ScrollDirector();

    this.sceneManager.addToScene(this.hypercube.group);

    this.postFX = new PostFX(
      this.sceneManager.renderer,
      this.sceneManager.scene,
      this.cameraRig.camera,
      !mobile,
    );
    this.sceneManager.setPostFX(this.postFX);

    this.scrollDirector.onProgress((progress, projectIndex) => {
      this.cameraRig.setProgress(progress);
      this.hypercube.setProgress(progress);
      this.hypercube.update(projects, projectIndex, this.cameraRig.camera, 0);
    });

    this.sceneManager.setTickCallback((delta) => {
      const projectIndex = this.scrollDirector.getProjectIndex();
      const progress = this.scrollDirector.getProgress();
      this.cameraRig.setProgress(progress);
      this.hypercube.setProgress(progress);
      this.hypercube.update(projects, projectIndex, this.cameraRig.camera, delta);
    });

    this.scrollDirector.init();
    this.sceneManager.start();

    window.addEventListener('resize', () => {
      this.sceneManager.resize(this.cameraRig);
    });
  }
}

export function bootstrapExperience(): void {
  redirectIfNoWebGL();
  showReducedMotionBanner();

  const canvas = document.getElementById('webgl') as HTMLCanvasElement | null;
  if (!canvas) return;

  new App(canvas);
}
