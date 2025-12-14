async function ExperiencePrompt({ experiences }) {
  const list = experiences.map(e => `
- ${e.position} at ${e.company} (${e.startDate} – ${e.endDate || "Present"})
  ${e.description}
`).join("\n");

  return `
Thiago’s professional experience includes:

${list}

Highlight ownership, impact, and technical depth.
`;
}

module.exports = ExperiencePrompt;
