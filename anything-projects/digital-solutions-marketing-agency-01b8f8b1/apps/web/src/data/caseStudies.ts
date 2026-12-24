// Only client-approved, verifiable work belongs in this registry.
export type CaseStudy = {
  slug: string;
  industry: string;
  tags?: string[];
  client: string;
  challenge: string;
  solution: string;
  results: string[];
  image: string;
  testimonial?: string;
  author?: string;
};

export const caseStudies: CaseStudy[] = [];

export const getCaseStudyBySlug = (slug: string) =>
  caseStudies.find((study) => study.slug === slug) ?? null;

export const getCaseStudiesByIndustry = (industry: string) =>
  caseStudies.filter((study) => study.industry === industry);

export const getCaseStudiesByTag = (tag: string) =>
  caseStudies.filter((study) => study.tags?.includes(tag));

export const getFeaturedCaseStudies = (count = 3) =>
  caseStudies.slice(0, count);
