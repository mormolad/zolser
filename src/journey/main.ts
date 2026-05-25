import '../styles/journey.css';
import { showReducedMotionBanner } from '../shared/prefersReducedMotion';
import { applySlideTransforms, JourneyScrollDirector } from './JourneyScrollDirector';
import { renderAllSlides } from './renderSlides';

class JourneyApp {
  private director = new JourneyScrollDirector();
  private slides: HTMLElement[] = [];

  constructor() {
    this.buildStage();
    this.director.init(() => this.tick());
    window.addEventListener('resize', () => this.tick());
  }

  private buildStage(): void {
    const root = document.getElementById('slides-root');
    if (!root) return;

    root.innerHTML = '';
    this.slides = renderAllSlides();
    for (const slide of this.slides) {
      root.appendChild(slide);
    }
  }

  private tick(): void {
    applySlideTransforms(this.slides, this.director);
  }
}

showReducedMotionBanner();
new JourneyApp();
