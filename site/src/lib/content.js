// Fetches site content from Sanity at build time. Falls back to data/content.json
// (the last known-good copy) if the fetch fails, so a bad build never breaks the site.
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import fallbackContent from '../data/content.json';

const UI_LABEL_KEYS = [
  'cvButton', 'emailButton', 'menu',
  'projectsTitle', 'projectsIntro',
  'certificatesTitle', 'experienceTitle',
  'designTitle', 'designIntro',
  'contactTitle', 'copyButton',
];

const IMAGE_WIDTH = 1600;

function uiLabels(source) {
  const out = {};
  for (const key of UI_LABEL_KEYS) out[key] = source[key];
  return out;
}

function pictureId(picture, index) {
  const filename = picture.asset?.originalFilename || '';
  return filename.replace(/\.[^./]+$/, '') || `picture-${index}`;
}

// Returns the picture ids (for the existing butler/phone CSS heuristics in
// site.js and ribbon.js) and fills `imageUrls` with id -> resized Sanity URL.
function mapPictures(pictures, builder, imageUrls) {
  return (pictures || []).map((picture, index) => {
    const id = pictureId(picture, index);
    if (picture.asset?._id) {
      imageUrls[id] = builder.image(picture).width(IMAGE_WIDTH).auto('format').url();
    }
    return id;
  });
}

async function fetchFromSanity(projectId, dataset) {
  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2025-01-01',
    useCdn: false,
  });
  const builder = createImageUrlBuilder(client);

  const data = await client.fetch(`{
    "settings": *[_type == "siteSettings"][0]{
      name, headline, line, keywords, logos, availability, email, github, linkedin, contactText,
      "cvFile": cvFile.asset->url
    },
    "projects": *[_type == "project"] | order(order asc){
      "id": slug.current, title, kind, summary, points, tools, phoneScreens, links, note,
      pictures[]{ alt, hotspot, crop, asset->{ _id, originalFilename } }
    },
    "certificates": *[_type == "certificate"] | order(order asc){ title, details, date },
    "experience": *[_type == "experience"] | order(order asc){ role, description, period },
    "designs": *[_type == "designSet"] | order(order asc){
      title, description, layout,
      pictures[]{ alt, hotspot, crop, asset->{ _id, originalFilename } }
    }
  }`);

  if (!data.settings) throw new Error('siteSettings document is missing');
  if (!data.projects?.length) throw new Error('no project documents found');

  const imageUrls = {};

  const content = {
    ...uiLabels(fallbackContent),
    name: data.settings.name,
    headline: data.settings.headline,
    line: data.settings.line,
    keywords: data.settings.keywords || [],
    logos: data.settings.logos || [],
    availability: data.settings.availability,
    email: data.settings.email,
    // No CV uploaded in Studio yet: fall back to the local public/cv.pdf,
    // same as content.json. An uploaded Studio file takes over automatically.
    cvFile: data.settings.cvFile || fallbackContent.cvFile,
    github: data.settings.github,
    linkedin: data.settings.linkedin,
    contactText: data.settings.contactText,
    projects: data.projects.map((p) => ({
      id: p.id,
      name: p.title,
      kind: p.kind,
      text: p.summary,
      points: p.points || [],
      tools: p.tools,
      images: mapPictures(p.pictures, builder, imageUrls),
      phones: Boolean(p.phoneScreens),
      links: (p.links || []).map((l) => [l.label, l.url]),
      note: p.note,
    })),
    certificates: data.certificates.map((c) => [c.title, c.details, c.date]),
    experience: data.experience.map((e) => [e.role, e.description, e.period]),
    designs: data.designs.map((d) => ({
      name: d.title,
      text: d.description,
      images: mapPictures(d.pictures, builder, imageUrls),
      phones: d.layout === 'phones',
      mix: d.layout === 'mixed',
    })),
  };

  return { content, imageUrls };
}

// Returns { content, imageUrls, source } where source is "sanity" or
// "content.json (fallback)", so callers can log or display which one was used.
export async function getContent() {
  const projectId = import.meta.env.SANITY_PROJECT_ID;
  const dataset = import.meta.env.SANITY_DATASET || 'production';

  if (!projectId) {
    console.warn('[content] SANITY_PROJECT_ID is not set, using content.json');
    return { content: fallbackContent, imageUrls: {}, source: 'content.json (fallback)' };
  }

  try {
    const { content, imageUrls } = await fetchFromSanity(projectId, dataset);
    console.log(`[content] fetched from Sanity (project ${projectId}, dataset ${dataset})`);
    return { content, imageUrls, source: 'sanity' };
  } catch (err) {
    console.error('[content] Sanity fetch failed, falling back to content.json:', err.message);
    return { content: fallbackContent, imageUrls: {}, source: 'content.json (fallback)' };
  }
}
