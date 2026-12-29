import type { APIRoute } from "astro";
import { companions, curator, getSkill, skills } from "../data/skills";

export const GET: APIRoute = () => {
  const lines = [
    "# Marketing Skills",
    "",
    "> Open-source marketing operators for AI agents.",
    "",
    "Homepage: https://marketingskills.net/",
    "Catalogue: https://marketingskills.net/skills/",
    "Machine-readable catalogue: https://marketingskills.net/catalog.json",
    "GitHub organization: https://github.com/marketingskills",
    `Curator: ${curator.name} (${curator.about})`,
    "",
    "## Operators",
    "",
    ...skills.map(
      (skill) =>
        `- ${skill.name} (${skill.kind}): https://marketingskills.net/skills/${skill.slug}/ - ${skill.tagline}${skill.includedIn ? ` Also in ${getSkill(skill.includedIn).name}.` : ""}`,
    ),
    "",
    "## Ideas and business strategy (external companions)",
    "",
    ...companions.map((project) => `- ${project.name}: ${project.repo} - ${project.tagline}`),
    "",
    "Use the project pages for example prompts and the linked GitHub repositories for the skill files and licences.",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
