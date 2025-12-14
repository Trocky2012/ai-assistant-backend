async function StrengthsPrompt({ strengths }) {
  const list = strengths.map(s => `- ${s.key}: ${s.value}`).join("\n");

  return `
Thiago’s professional strengths include:

${list}

Emphasize leadership, reliability, and collaboration.
`;
}

module.exports = StrengthsPrompt;
