import type { APIRoute } from 'astro';
import { profile, experience, projects } from '../data/resume';

/** /llms.txt: the same facts as the page, in plain text, for AI tools asked about him */
export const GET: APIRoute = ({ site }) => {
  const text = `# ${profile.name}

> ${profile.title} in Bangkok, Thailand, working remotely. ${profile.availability}

${profile.about.statement} ${profile.about.now}

Contact: ${new URL('/#contact', site)}
GitHub: ${profile.github}
LinkedIn: ${profile.linkedin}
CV: ${new URL(profile.cvFile, site)}

## Experience

${experience.map((j) => `- ${j.role}, ${j.company} (${j.period}, ${j.location})`).join('\n')}

## Projects

${projects.map((p) => `- ${p.link ? `[${p.name}](${p.link})` : p.name}: ${p.about ?? ''} ${p.description}`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
