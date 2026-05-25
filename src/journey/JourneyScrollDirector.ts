import { clamp } from '../shared/math';
import { prefersReducedMotion } from '../shared/prefersReducedMotion';
import { getSlideLabel } from './renderSlides';
import {
  FIRST_PROJECT_SLIDE,
  isProjectSlideIndex,
  PROJECT_SLIDE_COUNT,
  SLIDE_COUNT,
} from './slides';
import { CENTERED, goldenSpiralTransform, type SpiralTransform } from './spiral';

export class JourneyScrollDirector {
  private fromIndex = 0;
  private toIndex = 0;
  private transitionT = 0;
  private direction: 'down' | 'up' = 'down';
  private lastScrollY = 0;
  private sections: HTMLElement[] = [];
  private onUpdate: (() => void) | null = null;

  init(onUpdate: () => void): void {
    this.onUpdate = onUpdate;
    this.sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('keydown', this.handleKeyDown);
    this.handleScroll();
  }

  getFromIndex(): number {
    return this.fromIndex;
  }

  getToIndex(): number {
    return this.toIndex;
  }

  getTransitionT(): number {
    return this.transitionT;
  }

  getDirection(): 'down' | 'up' {
    return this.direction;
  }

  private handleScroll = (): void => {
    const vh = window.innerHeight;
    const scrollY = window.scrollY;

    this.direction = scrollY >= this.lastScrollY ? 'down' : 'up';
    this.lastScrollY = scrollY;

    const maxIndex = SLIDE_COUNT - 1;
    const floatIndex = vh > 0 ? clamp(scrollY / vh, 0, maxIndex) : 0;
    this.fromIndex = clamp(Math.floor(floatIndex), 0, maxIndex);
    this.toIndex = clamp(this.fromIndex + 1, 0, maxIndex);
    this.transitionT = floatIndex - this.fromIndex;

    this.onUpdate?.();
    this.updateCounter();
    this.updateLiveRegion();
  };

  private updateCounter(): void {
    const counter = document.getElementById('counter');
    if (!counter) return;

    const active = this.transitionT < 0.5 ? this.fromIndex : this.toIndex;
    if (!isProjectSlideIndex(active)) {
      counter.textContent = '';
      return;
    }
    counter.textContent = `${active - FIRST_PROJECT_SLIDE + 1} / ${PROJECT_SLIDE_COUNT}`;
  }

  private updateLiveRegion(): void {
    const region = document.getElementById('sr-project');
    if (!region) return;

    const active = this.transitionT < 0.5 ? this.fromIndex : this.toIndex;
    region.textContent = getSlideLabel(active);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'a' || event.key === 'A' || event.key === 'ф' || event.key === 'Ф') {
      window.location.href = '/accessible.html';
      return;
    }
    if (event.key === 'h' || event.key === 'H' || event.key === 'р' || event.key === 'Р') {
      window.location.href = '/hypercube.html';
      return;
    }

    const num = parseInt(event.key, 10);
    if (num >= 1 && num <= PROJECT_SLIDE_COUNT) {
      event.preventDefault();
      this.scrollToSlide(FIRST_PROJECT_SLIDE + num - 1);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      this.scrollBySection(1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      this.scrollBySection(-1);
    }
  };

  private scrollToSlide(index: number): void {
    const vh = window.innerHeight;
    window.scrollTo({ top: index * vh, behavior: 'smooth' });
  }

  private scrollBySection(direction: number): void {
    const vh = window.innerHeight;
    const current = clamp(Math.round(window.scrollY / vh), 0, this.sections.length - 1);
    const next = clamp(current + direction, 0, this.sections.length - 1);
    this.sections[next]?.scrollIntoView({ behavior: 'smooth' });
  }
}

function transformForSlide(
  slideIndex: number,
  fromIndex: number,
  toIndex: number,
  t: number,
  direction: 'down' | 'up',
  vmin: number,
  reduced: boolean,
): SpiralTransform {
  if (reduced) {
    const active = t < 0.5 ? fromIndex : toIndex;
    if (slideIndex === active) return CENTERED;
    return { ...CENTERED, opacity: 0 };
  }

  if (slideIndex === fromIndex && slideIndex === toIndex) {
    return CENTERED;
  }

  if (direction === 'down') {
    if (slideIndex === fromIndex) {
      return t < 0.001 ? CENTERED : goldenSpiralTransform(t, slideIndex, vmin);
    }
    if (slideIndex === toIndex) {
      return t < 0.001 ? goldenSpiralTransform(1, slideIndex, vmin) : goldenSpiralTransform(1 - t, slideIndex, vmin);
    }
  } else {
    if (slideIndex === fromIndex) {
      return t < 0.001 ? CENTERED : goldenSpiralTransform(1 - t, slideIndex, vmin);
    }
    if (slideIndex === toIndex) {
      return t < 0.001 ? goldenSpiralTransform(1, slideIndex, vmin) : goldenSpiralTransform(t, slideIndex, vmin);
    }
  }

  return goldenSpiralTransform(1, slideIndex, vmin);
}

export function applySlideTransforms(
  slideElements: HTMLElement[],
  director: JourneyScrollDirector,
): void {
  const vmin = Math.min(window.innerWidth, window.innerHeight);
  const fromIndex = director.getFromIndex();
  const toIndex = director.getToIndex();
  const t = director.getTransitionT();
  const direction = director.getDirection();
  const reduced = prefersReducedMotion();

  for (let i = 0; i < slideElements.length; i++) {
    const slide = slideElements[i];
    const transform = transformForSlide(i, fromIndex, toIndex, t, direction, vmin, reduced);
    const isActive = i === fromIndex || i === toIndex;

    slide.style.transform = `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotate}deg)`;
    slide.style.opacity = String(isActive ? transform.opacity : 0);
    slide.style.zIndex = String(i === fromIndex ? 10 : i === toIndex ? 9 : 1);
    slide.style.pointerEvents = isActive && transform.opacity > 0.5 ? 'auto' : 'none';
    slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
  }
}
