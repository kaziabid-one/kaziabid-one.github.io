# Decisions and open items

## Decided
- Astro + Sanity, hosted on GitHub Pages (not Vercel or Netlify).
- Very light and fast; adding projects and achievements must be easy.
- Repository for a user site: `kaziabid-one.github.io` (change if the GitHub username changes again).
- Public email: kaziabid.one@gmail.com. No phone number.
- Deploy via `.github/workflows/deploy.yml` (GitHub Actions, `withastro/action`): runs on push to `main` touching `site/**`, on manual dispatch, and on a `repository_dispatch` event of type `sanity-publish`. The Sanity publish webhook posts that event straight to GitHub's dispatches API — no extra server. Needs a GitHub PAT, set only in the Sanity webhook's Authorization header, never a repo secret or a committed file.
- CV: `site/public/cv.pdf`, no phone number in it (the .tex sources in private/ still have it, but private/ is never committed). `content.cvFile` defaults to `/cv.pdf` (set in content.json, and in content.js's Sanity path when Studio's siteSettings.cvFile file field is empty). Uploading a file there overrides it.

## Still missing
- Flow AI screenshots, certificate images, volunteering entries, "menu designs".
- Rent & Nest pictures show a redesign concept and are labelled that way.
- The a2i National Portal redesign is credited as designed with Labiba Rahman.
