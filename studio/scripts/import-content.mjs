// Imports site/src/data/content.json and reference-site/img into Sanity.
// Run once to seed the studio, then edit content there (see CLAUDE.md "Later work").
import { createClient } from "@sanity/client";
import { readFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const IMG_DIR = path.join(ROOT, "reference-site/img");
const CONTENT_PATH = path.join(ROOT, "site/src/data/content.json");

const token = process.env.SANITY_API_TOKEN;
if (!token) {
  console.error("Missing SANITY_API_TOKEN in studio/.env");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  apiVersion: "2025-01-01",
  token,
  useCdn: false,
});

const imageAssetCache = new Map();

async function uploadImage(id) {
  if (imageAssetCache.has(id)) return imageAssetCache.get(id);
  const filePath = path.join(IMG_DIR, `${id}.jpg`);
  const asset = await client.assets.upload("image", createReadStream(filePath), {
    filename: `${id}.jpg`,
  });
  imageAssetCache.set(id, asset);
  return asset;
}

async function pictures(ids, altFallback) {
  const result = [];
  for (const id of ids) {
    const asset = await uploadImage(id);
    result.push({
      _type: "image",
      _key: id,
      alt: altFallback,
      asset: { _type: "reference", _ref: asset._id },
    });
  }
  return result;
}

function links(pairs = []) {
  return pairs.map(([label, url], i) => ({
    _type: "link",
    _key: `link-${i}`,
    label,
    url,
  }));
}

async function run() {
  const content = JSON.parse(await readFile(CONTENT_PATH, "utf-8"));

  console.log("Site settings...");
  await client.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    name: content.name,
    headline: content.headline,
    line: content.line,
    keywords: content.keywords.map((k, i) => ({ _type: "keyword", _key: `keyword-${i}`, ...k })),
    availability: content.availability,
    email: content.email,
    github: content.github,
    linkedin: content.linkedin,
    contactText: content.contactText,
  });

  console.log(`Projects (${content.projects.length})...`);
  for (const [i, p] of content.projects.entries()) {
    await client.createOrReplace({
      _id: `project-${p.id}`,
      _type: "project",
      title: p.name,
      slug: { _type: "slug", current: p.id },
      kind: p.kind,
      summary: p.text,
      points: p.points,
      tools: p.tools,
      pictures: await pictures(p.images, p.name),
      phoneScreens: Boolean(p.phones),
      links: links(p.links),
      note: p.note,
      order: i,
    });
  }

  console.log(`Certificates (${content.certificates.length})...`);
  for (const [i, [title, details, date]] of content.certificates.entries()) {
    await client.createOrReplace({
      _id: `certificate-${i}`,
      _type: "certificate",
      title,
      details,
      date,
      order: i,
    });
  }

  console.log(`Experience (${content.experience.length})...`);
  for (const [i, [role, description, period]] of content.experience.entries()) {
    await client.createOrReplace({
      _id: `experience-${i}`,
      _type: "experience",
      role,
      description,
      period,
      order: i,
    });
  }

  console.log(`Design sets (${content.designs.length})...`);
  for (const [i, d] of content.designs.entries()) {
    const layout = d.phones ? "phones" : d.mix ? "mixed" : "grid";
    await client.createOrReplace({
      _id: `designSet-${i}`,
      _type: "designSet",
      title: d.name,
      description: d.text,
      pictures: await pictures(d.images, d.name),
      layout,
      order: i,
    });
  }

  console.log("Done.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
