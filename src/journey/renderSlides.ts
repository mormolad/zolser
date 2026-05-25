import { siteInfo } from '../data/projects';
import type { SlideDef } from './slides';
import { slides } from './slides';

function createSlideElement(def: SlideDef, index: number): HTMLElement {
  const slide = document.createElement('article');
  slide.className = `journey-slide journey-slide--${def.kind}`;
  slide.dataset.index = String(index);
  slide.dataset.kind = def.kind;

  const inner = document.createElement('div');
  inner.className = 'journey-slide__inner';
  inner.innerHTML = renderSlideContent(def);
  slide.appendChild(inner);

  return slide;
}

function renderSlideContent(def: SlideDef): string {
  switch (def.kind) {
    case 'intro':
      return `
        <h1 class="journey-slide__title journey-slide__title--hero">Привет.</h1>
        <p class="journey-slide__role">${siteInfo.role}</p>
        <div class="journey-slide__contacts">
          <a href="mailto:${siteInfo.email}">Email</a>
          <a href="${siteInfo.telegram}" target="_blank" rel="noopener noreferrer">Telegram</a>
          <a href="${siteInfo.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
        <p class="journey-slide__scroll-hint">Scroll</p>
      `;
    case 'manifesto':
      return `
        <h2 class="journey-slide__title journey-slide__title--manifesto">${siteInfo.tagline}</h2>
        <p class="journey-slide__desc">
          Портфолио — взгляд на то, как я проектирую и прототипирую в коде. Сделать что-то
          знакомое, запрограммировать неожиданное, чтобы люди что-то почувствовали.
        </p>
      `;
    case 'project': {
      const project = def.project!;
      const num = (def.projectIndex ?? 0) + 1;
      const tags = project.tags.map((t) => `<span class="tag">${t}</span>`).join('');
      const links = [
        project.links.live ? `<a href="${project.links.live}">Visit</a>` : '',
        project.links.repo ? `<a href="${project.links.repo}">Repo</a>` : '',
        project.links.demo ? `<a href="${project.links.demo}">Demo</a>` : '',
      ]
        .filter(Boolean)
        .join('');
      return `
        <p class="journey-slide__index">${String(num).padStart(2, '0')}</p>
        <h2 class="journey-slide__title">${project.title}</h2>
        <p class="journey-slide__desc">${project.description}</p>
        <div class="journey-slide__tags">${tags}</div>
        <div class="journey-slide__links">${links}</div>
      `;
    }
    case 'contact':
      return `
        <h2 class="journey-slide__title journey-slide__title--contact">Контакт</h2>
        <p class="journey-slide__desc">Доступен для интересных проектов.</p>
        <div class="journey-slide__contact-links">
          <a href="mailto:${siteInfo.email}">${siteInfo.email}</a>
          <a href="${siteInfo.telegram}" target="_blank" rel="noopener noreferrer">Telegram</a>
          <a href="${siteInfo.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      `;
  }
}

export function renderAllSlides(): HTMLElement[] {
  return slides.map((def, index) => createSlideElement(def, index));
}

export function getSlideLabel(index: number): string {
  const def = slides[index];
  if (!def) return '';
  if (def.kind === 'project' && def.project) {
    return `${def.project.title}. ${def.project.description}`;
  }
  if (def.kind === 'intro') return 'Привет. Портфолио разработчика.';
  if (def.kind === 'manifesto') return `${siteInfo.tagline}. О подходе к работе.`;
  if (def.kind === 'contact') return 'Контакт. Доступен для интересных проектов.';
  return '';
}
