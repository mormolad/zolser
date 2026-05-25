import { projects } from '../data/projects';
import type { Project } from '../shared/types';

export type SlideKind = 'intro' | 'manifesto' | 'project' | 'contact';

export interface SlideDef {
  id: string;
  kind: SlideKind;
  project?: Project;
  projectIndex?: number;
}

export const SLIDE_COUNT = 10;
export const FIRST_PROJECT_SLIDE = 2;
export const PROJECT_SLIDE_COUNT = projects.length;

export const slides: SlideDef[] = [
  { id: 'intro', kind: 'intro' },
  { id: 'manifesto', kind: 'manifesto' },
  ...projects.map((project, index) => ({
    id: project.id,
    kind: 'project' as const,
    project,
    projectIndex: index,
  })),
  { id: 'contact', kind: 'contact' },
];

export function isProjectSlideIndex(index: number): boolean {
  return index >= FIRST_PROJECT_SLIDE && index < FIRST_PROJECT_SLIDE + PROJECT_SLIDE_COUNT;
}

export function projectNumberFromSlideIndex(index: number): number {
  return index - FIRST_PROJECT_SLIDE + 1;
}
