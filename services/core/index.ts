import { projectsApi } from "./projects";
import { revisionsApi } from "./revisions";
import { extractionsApi } from "./extractions";
import { tmApi } from "./tm";
import { jobsApi } from "./jobs";
import { glossaryApi } from "./glossary";
import { analyticsApi } from "./analytics";
import { readerApi } from "./reader";
import { imagesApi } from "./images";

export const Apis = {
  projects: projectsApi,
  revisions: revisionsApi,
  extractions: extractionsApi,
  tm: tmApi,
  jobs: jobsApi,
  glossary: glossaryApi,
  analytics: analyticsApi,
  reader: readerApi,
  images: imagesApi,
};
