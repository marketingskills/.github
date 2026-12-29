// Use the same build visitors download. This script needs only Node.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (file) => readFileSync(file, "utf8");
const { skills, groups, companions, homepage } = JSON.parse(read("dist/catalog.json"));
const slugs = new Set(skills.map((s) => s.slug));
assert.equal(slugs.size, skills.length, "Duplicate skill slug");
assert.equal(new Set(groups.map((g) => g.id)).size, groups.length, "Duplicate category");

const home = read("dist/index.html");
const directory = read("dist/skills/index.html");
const sitemap = read("dist/sitemap.xml");
const llms = read("dist/llms.txt");
for (const skill of skills) {
  const path = `/skills/${skill.slug}/`;
  assert(groups.some((g) => g.id === skill.group), `Missing category for ${skill.slug}`);
  assert(home.includes(`href="${path}"`) && directory.includes(`href="${path}"`), `Missing card or listing for ${path}`);
  assert(sitemap.includes(`<loc>${homepage}${path}</loc>`) && llms.includes(homepage + path), `Missing discovery link for ${path}`);
  const page = read(`dist${path}index.html`);
  assert(page.includes(skill.install) && page.includes(skill.repo + "/blob/main/LICENSE"), `Check install and licence for ${path}`);
  for (const related of skill.related) {
    assert(slugs.has(related) && related !== skill.slug, `Invalid related skill ${related} on ${path}`);
    assert(page.includes(`href="/skills/${related}/"`), `Missing link to ${related} on ${path}`);
  }
  if (skill.includedIn) {
    assert(skills.some((s) => s.slug === skill.includedIn && s.kind === "Skill pack"), `Unknown pack for ${path}`);
  }
}

const profile = "../profile/README.md";
const start = "<!-- catalogue:start -->";
const end = "<!-- catalogue:end -->";
const current = read(profile);
const before = current.indexOf(start);
const after = current.indexOf(end);
assert(before >= 0 && after > before, "Restore the catalogue markers in profile/README.md");
const sections = groups.map(({ name, id }) => ({
  name,
  projects: skills.filter((s) => s.group === id),
}));
sections.push({ name: "Ideas and business strategy", projects: companions, external: true });
const links = sections.map(({ name }) => `[${name}](#${name.toLowerCase().replace(/[^a-z0-9 -]/g, "").replaceAll(" ", "-")})`);
const lines = [start, "<!-- Generated from site/src/data/skills.ts. Run npm run profile in site/. -->", "",
  links.join(" · "), ""];
for (const section of sections) {
  assert(section.projects.length, `Empty category: ${section.name}`);
  lines.push(`## ${section.name}`, "");
  if (section.external) lines.push("These companion projects live under [Duncan Trevithick’s account](https://github.com/dunctk).", "");
  lines.push("| Project | What it does | Install |", "|---|---|---|");
  for (const item of section.projects) {
    const pack = skills.find((s) => s.slug === item.includedIn);
    const note = pack ? ` Also in [${pack.name}](${pack.repo}).` : "";
    const text = item.tagline.replaceAll("|", "&#124;");
    lines.push(`| [${item.name}](${item.repo}) | ${text}${note} | \`${item.install}\` |`);
  }
  lines.push("");
}
const next = current.slice(0, before) + lines.join("\n") + current.slice(after);
if (process.argv.includes("--write")) {
  if (current !== next) writeFileSync(profile, next);
} else if (current !== next) {
  throw new Error("Profile is out of date. Run npm run profile in site/ and commit profile/README.md.");
}
console.log(`Checked ${skills.length} projects and ${companions.length} companions.`);
