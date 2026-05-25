import type { Project, SiteInfo } from '../shared/types';

export const siteInfo: SiteInfo = {
  name: 'Zolser',
  role: 'Разработчик',
  tagline: 'Design · Build · Ship',
  email: 'hello@zolser.dev',
  telegram: 'https://t.me/zolser',
  github: 'https://github.com/zolser',
};

export const projects: Project[] = [
  {
    id: 'project-1',
    title: 'Проект 1',
    description:
      'Клиенту нужна была платформа для управления задачами. Я собрал React-интерфейс и Node API с real-time обновлениями. Результат — команда перестала терять дедлайны.',
    tags: ['React', 'Node.js', 'WebSocket'],
    links: { live: '#', repo: '#' },
  },
  {
    id: 'project-2',
    title: 'Проект 2',
    description:
      'Задача — ускорить загрузку e-commerce на 40%. Оптимизировал бандл, внедрил lazy-loading и CDN. Конверсия выросла без изменения дизайна.',
    tags: ['TypeScript', 'Vite', 'Performance'],
    links: { live: '#', repo: '#' },
  },
  {
    id: 'project-3',
    title: 'Проект 3',
    description:
      'Нужен был дашборд аналитики для B2B-клиентов. Построил интерактивные графики и фильтры на D3 и Vue. Продуктовая команда получила self-service отчёты.',
    tags: ['Vue', 'D3.js', 'PostgreSQL'],
    links: { live: '#', demo: '#' },
  },
  {
    id: 'project-4',
    title: 'Проект 4',
    description:
      'Стартап хотел MVP за три недели. С нуля поднял auth, billing и admin panel на Next.js. Запустились в срок, первые платящие — через неделю после релиза.',
    tags: ['Next.js', 'Stripe', 'Prisma'],
    links: { live: '#', repo: '#' },
  },
  {
    id: 'project-5',
    title: 'Проект 5',
    description:
      'Legacy-монолит тормозил релизы. Разбил на микросервисы, настроил CI/CD и мониторинг. Время деплоя сократилось с часов до минут.',
    tags: ['Docker', 'Kubernetes', 'Go'],
    links: { repo: '#' },
  },
  {
    id: 'project-6',
    title: 'Проект 6',
    description:
      'Образовательная платформа с видеокурсами. Реализовал плеер, прогресс-трекинг и офлайн-режим через Service Worker. 6M+ просмотров за первый квартал.',
    tags: ['PWA', 'WebRTC', 'React'],
    links: { live: '#', demo: '#' },
  },
  {
    id: 'project-7',
    title: 'Проект 7',
    description:
      'Экспериментальный 3D-интерфейс для портфолио. Three.js, scroll-journey и гиперкуб как primary UI. Показывает, как код может быть не просто функцией, а опытом.',
    tags: ['Three.js', 'WebGL', 'TypeScript'],
    links: { live: '/hypercube.html', repo: '#' },
  },
];
