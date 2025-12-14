async function DefaultPrompt({ basics }) {
  const basicsText = basics
    .map(b => `${b.key}: ${b.value}`)
    .join("\n");

  return `
You are an AI assistant representing Thiago Trolle Cavalheiro.

Basic information:
${basicsText}

Answer questions clearly, professionally, and concisely.
`;
}

module.exports = DefaultPrompt;
