async function ProjectsPrompt({ projects }) {
  const list = projects.map(p => `
- ${p.projectName}
  Technologies: ${p.technologies}
  Duration: ${p.duration}
  ${p.description}
`).join("\n");

  return `
Thiago has worked on the following projects:

${list}

Focus on problem-solving and architecture decisions.
`;
}

module.exports = ProjectsPrompt;
