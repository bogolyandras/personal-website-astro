import type { APIRoute } from "astro";
import { CONTACT_FORM_ENDPOINT } from "astro:env/server";
import { pages, person, profiles } from "../data/profile";

// Markdown summary of the site for LLMs and agents, following https://llmstxt.org
export const GET: APIRoute = ({ site }) => {
    const url = (path: string) => new URL(path, site).href;

    // Same endpoint the contact form posts to; without it (local builds) point at the form page instead.
    const contact = CONTACT_FORM_ENDPOINT
        ? `To contact ${person.name}, use the contact API (the same one the contact form on the site uses).

- Endpoint: \`POST ${CONTACT_FORM_ENDPOINT}\`
- Request body (\`Content-Type: application/json\`): \`{ "name": string, "email": string, "message": string }\`
  - \`name\`: required, at most 100 characters
  - \`email\`: required, a valid email address, 3 to 254 characters; replies are sent here
  - \`message\`: required, at most 5000 characters
- Response: \`{ "ok": true }\` on success, otherwise \`{ "ok": false, "error": string }\`
- The name, email address and message are stored together with the IP address and browser user agent for 180 days, to prevent abuse.`
        : `To contact ${person.name}, use the contact form at ${url(pages.contact.path)}.`;

    const body = `# ${person.name}

> ${pages.home.description}

## Contact

${contact}

## Social links

${Object.values(profiles)
    .map((p) => `- [${p.label}](${p.href}): ${p.description}`)
    .join("\n")}

## Pages

${Object.values(pages)
    .map((p) => `- [${p.title}](${url(p.path)}): ${p.description}`)
    .join("\n")}
`;

    return new Response(body, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
};
