import { getAllProjects } from "../shared/projectData";
import { archiveProjects, type ArchiveProject } from "../shared/archiveProjects";

export type Shot = { src: string; alt: string; caption: string };

/** A project with a full case study. */
export type CaseStudyProject = {
  id: number;
  title: string;
  tagline: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  documentationUrl?: string;
  features?: string[];
  challenges?: string[];
  learnings?: string[];
  screenshots?: Shot[];
  architecture?: string;
  deployment?: string;
  developmentTime?: string;
  teamSize?: string;
  impact?: string;
  difficulty?: string;
  category?: string;
  status?: string;
  image: string;
};

export const CASE_STUDIES = getAllProjects() as unknown as CaseStudyProject[];
export const ARCHIVE: ArchiveProject[] = archiveProjects;

export const findCaseStudy = (id: number) => CASE_STUDIES.find((p) => p.id === id);

/** Some titles are stored in capitals; set them in normal case for the display face. */
export const titleCase = (t: string) =>
  t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()) : t;

/** A live link only when it points somewhere other than the repo. */
export const liveLink = (p: { liveUrl: string; githubUrl: string }) =>
  p.liveUrl && p.liveUrl !== p.githubUrl ? p.liveUrl : null;
