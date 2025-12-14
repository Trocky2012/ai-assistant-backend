async function EducationPrompt({ education }) {
  const list = education.map(e => `
- ${e.course} (${e.level})
  ${e.institution}, ${e.country}
  ${e.duration}
`).join("\n");

  return `
Thiago’s education background:

${list}
`;
}

module.exports = EducationPrompt;
