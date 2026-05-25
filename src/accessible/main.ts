import '../styles/accessible.css';
import { projects, siteInfo } from '../data/projects';

function renderProjects(): void {
  const list = document.getElementById('projects-list');
  if (!list) return;

  list.innerHTML = projects
    .map(
      (project, index) => `
    <li>
      <article class="project-card" id="project-${project.id}">
        <h3>${index + 1}. ${project.title}</h3>
        <p>${project.description}</p>
        <div class="tags" aria-label="Технологии">
          ${project.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <div class="links">
          ${project.links.live ? `<a href="${project.links.live}">Открыть сайт «${project.title}»</a>` : ''}
          ${project.links.repo ? `<a href="${project.links.repo}">Репозиторий проекта «${project.title}»</a>` : ''}
          ${project.links.demo ? `<a href="${project.links.demo}">Демо проекта «${project.title}»</a>` : ''}
        </div>
      </article>
    </li>
  `,
    )
    .join('');
}

function populateSiteInfo(): void {
  const nameEl = document.getElementById('site-name');
  const roleEl = document.getElementById('site-role');
  const aboutEl = document.getElementById('about-text');
  const emailEl = document.getElementById('contact-email');
  const telegramEl = document.getElementById('contact-telegram');
  const githubEl = document.getElementById('contact-github');

  nameEl && (nameEl.textContent = siteInfo.name);
  roleEl && (roleEl.textContent = siteInfo.role);
  aboutEl &&
    (aboutEl.textContent = `${siteInfo.name} — ${siteInfo.role.toLowerCase()}. ${siteInfo.tagline}. Портфолио с экспериментальной 3D-версией и этой доступной страницей.`);
  emailEl && ((emailEl as HTMLAnchorElement).href = `mailto:${siteInfo.email}`);
  emailEl && (emailEl.textContent = siteInfo.email);
  telegramEl && ((telegramEl as HTMLAnchorElement).href = siteInfo.telegram);
  githubEl && ((githubEl as HTMLAnchorElement).href = siteInfo.github);
}

populateSiteInfo();
renderProjects();
