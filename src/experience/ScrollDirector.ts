import { clamp } from '../shared/math';

type ScrollListener = (progress: number, projectIndex: number) => void;

const PROJECT_START = 0.15;
const PROJECT_RANGE = 0.77;
const PROJECT_COUNT = 7;

export class ScrollDirector {
  private listeners: ScrollListener[] = [];
  private progress = 0;
  private projectIndex = 0;
  private sections: HTMLElement[] = [];

  init(): void {
    this.sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('keydown', this.onKeyDown);
    this.onScroll();
  }

  destroy(): void {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('keydown', this.onKeyDown);
  }

  onProgress(listener: ScrollListener): void {
    this.listeners.push(listener);
  }

  getProgress(): number {
    return this.progress;
  }

  getProjectIndex(): number {
    return this.projectIndex;
  }

  private onScroll = (): void => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    this.progress = scrollHeight > 0 ? clamp(window.scrollY / scrollHeight, 0, 1) : 0;
    this.projectIndex = this.progressToProject(this.progress);
    this.notify();
    this.updateCounter();
    this.updateLiveRegion();
  };

  private progressToProject(progress: number): number {
    if (progress < PROJECT_START) return 0;
    if (progress >= PROJECT_START + PROJECT_RANGE) return PROJECT_COUNT - 1;
    const t = (progress - PROJECT_START) / PROJECT_RANGE;
    return clamp(Math.floor(t * PROJECT_COUNT), 0, PROJECT_COUNT - 1);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.progress, this.projectIndex);
    }
  }

  private updateCounter(): void {
    const counter = document.getElementById('counter');
    if (!counter) return;

    if (this.progress < PROJECT_START) {
      counter.textContent = '';
      return;
    }
    counter.textContent = `${this.projectIndex + 1} / ${PROJECT_COUNT}`;
  }

  private updateLiveRegion(): void {
    const region = document.getElementById('sr-project');
    if (!region) return;

    if (this.progress < PROJECT_START) {
      region.textContent = '';
      return;
    }

    const section = document.querySelector<HTMLElement>(
      `[data-section="project"][data-index="${this.projectIndex}"]`,
    );
    const title = section?.querySelector('h2')?.textContent ?? '';
    const desc = section?.querySelector('p')?.textContent ?? '';
    region.textContent = `Проект ${this.projectIndex + 1} из ${PROJECT_COUNT}: ${title}. ${desc}`;
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'a' || event.key === 'A' || event.key === 'ф' || event.key === 'Ф') {
      window.location.href = '/accessible.html';
      return;
    }
    if (event.key === 'Escape') {
      window.location.href = '/';
      return;
    }

    const num = parseInt(event.key, 10);
    if (num >= 1 && num <= 7) {
      event.preventDefault();
      this.scrollToProject(num - 1);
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

  private scrollToProject(index: number): void {
    const section = document.querySelector<HTMLElement>(
      `[data-section="project"][data-index="${index}"]`,
    );
    section?.scrollIntoView({ behavior: 'smooth' });
  }

  private scrollBySection(direction: number): void {
    const scrollY = window.scrollY;
    const current = this.sections.findIndex((section) => {
      const top = section.offsetTop;
      return scrollY >= top - 10 && scrollY < top + section.offsetHeight - 10;
    });
    const next = clamp(current + direction, 0, this.sections.length - 1);
    this.sections[next]?.scrollIntoView({ behavior: 'smooth' });
  }
}
