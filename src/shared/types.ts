export interface ProjectLinks {
  live?: string;
  repo?: string;
  demo?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  links: ProjectLinks;
  thumbnail?: string;
}

export interface SiteInfo {
  name: string;
  role: string;
  tagline: string;
  email: string;
  telegram: string;
  github: string;
}
