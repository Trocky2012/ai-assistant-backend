async function TechPrompt({ projects, experiences }) {
  const techSet = new Set();

  [...projects, ...experiences].forEach(item => {
    if (item.technologies) {
      item.technologies.split(",").forEach(t => techSet.add(t.trim()));
    }
  });

  return `
Thiago’s main technologies include:
${[...techSet].join(", ")}

He prioritizes clean architecture, scalability, and maintainability.
`;
}

module.exports = TechPrompt;
