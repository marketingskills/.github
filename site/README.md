# MarketingSkills.net

The static website and the GitHub organisation directory share [one catalogue](src/data/skills.ts). Astro builds the home page, the directory, project pages, [catalog.json](https://marketingskills.net/catalog.json), [llms.txt](https://marketingskills.net/llms.txt) and the [sitemap](https://marketingskills.net/sitemap.xml).

## Update the catalogue

Run the commands below from `site/` with Node 22.12 or newer and npm.

1. Edit `src/data/skills.ts`. Use the repository name as the slug. Check the first prompt against the name inside the relevant `SKILL.md`. Link related projects by slug. Set `includedIn` for a standalone skill also shipped in a pack.
2. Keep externally maintained projects in `companions`. They appear separately in the directory, the profile and the discovery files.
3. Build the site and regenerate the profile.

```bash
npm install
npm run profile
npm run check:catalogue
```

Review and commit the data and [profile README](../profile/README.md) together. Only the section between the catalogue markers is generated. The site check fails if that section is stale, a related skill is missing or a project is absent from the built listings. Run `npm run dev` for a local preview.

## Release

Build with `npm run build` and check with `npm run check:catalogue`. The output is in `dist/`. The Marketing Skills Cloudflare Pages project uses direct uploads. A GitHub push updates the profile only.

After verifying the target account and project, publish the reviewed build with `wrangler pages deploy dist --project-name marketingskills --branch main`. Confirm that the public directory and discovery files match the build. Keep the existing SEO installer at `public/seo`.
