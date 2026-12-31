# Decisions and open items

## Decided
- Astro + Sanity, hosted on GitHub Pages (not Vercel or Netlify).
- Very light and fast; adding projects and achievements must be easy.
- Repository for a user site: `kaziabid-one.github.io` (change if the GitHub username changes again).
- Public email: kaziabid.one@gmail.com. No phone number.
- Deploy via `.github/workflows/deploy.yml` (GitHub Actions, `withastro/action`): runs on push to `main` touching `site/**`, on manual dispatch, and on a `repository_dispatch` event of type `sanity-publish`. The Sanity publish webhook posts that event straight to GitHub's dispatches API — no extra server. Needs a GitHub PAT, set only in the Sanity webhook's Authorization header, never a repo secret or a committed file.

## Still missing
- CV as a PDF without the phone number (the CV button has no file yet). The .tex files in private/ still contain it.
- Flow AI screenshots, certificate images, volunteering entries, "menu designs".
- Rent & Nest pictures show a redesign concept and are labelled that way.
- The a2i National Portal redesign is credited as designed with Labiba Rahman.
