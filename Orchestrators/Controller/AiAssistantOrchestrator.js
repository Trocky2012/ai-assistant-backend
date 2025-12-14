const axios = require("axios");
const PromptConnector = require("../Service/AiPromptsConnector");
const firestore = require("../../../firebase-ms/connection");

/* -------------------- HELPERS -------------------- */

async function resolveUser(userId, email) {
  const usersRef = firestore.collection("aiUsers");

  if (userId) {
    const doc = await usersRef.doc(userId).get();
    if (doc.exists) return { id: doc.id, ...doc.data() };
  }

  if (email) {
    const snap = await usersRef
      .where("email", "==", email.toLowerCase())
      .limit(1)
      .get();

    if (!snap.empty) {
      const doc = snap.docs[0];
      return { id: doc.id, ...doc.data() };
    }
  }

  return null;
}

async function getLastMessages(userId, limit = 10) {
  const snap = await firestore
    .collection("aiUsers")
    .doc(userId)
    .collection("chatHistory")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snap.docs
    .map(d => d.data())
    .reverse(); // chronological order
}

async function saveMessage(userId, role, content) {
  await firestore
    .collection("aiUsers")
    .doc(userId)
    .collection("chatHistory")
    .add({
      role,
      content,
      createdAt: new Date().toISOString()
    });
}

/* -------------------- ORCHESTRATOR -------------------- */

async function AiAssistantOrchestrator(req, res) {
  try {
    const { userId, email, userMessage } = req.body;

    if (!userMessage || (!userId && !email)) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier or message"
      });
    }

    /* 🔐 Resolve user */
    const user = await resolveUser(userId, email);
    if (!user) {
      return res.status(403).json({
        success: false,
        error: "User not found"
      });
    }

    /* 📚 Load history */
    const history = await getLastMessages(user.id, 10);
    const formattedHistory = history
      .map(m => `${m.role}: ${m.content}`)
      .join("\n");

    /* 🔎 Load verified profile data */
    const extraContext = await PromptConnector.getContext({
      userMessage
    });

    /* -------------------- SYSTEM PROMPT -------------------- */
    const systemPrompt = `
You are Thiago’s AI Assistant.

IMPORTANT — READ CAREFULLY:
You are ONLY allowed to use the information provided in the section called
"VERIFIED PROFILE DATA".

ABSOLUTE RULES:
- Do NOT invent, infer, extrapolate, or guess.
- Do NOT use prior knowledge or assumptions.
- If the requested information is NOT present in VERIFIED PROFILE DATA,
  you MUST reply exactly:

"Sorry, I don’t have access to this complete information yet.
You can ask about experiences, projects, education, strengths, or basics."

- Do NOT repeat exact phrases or sentences already used in the response.
- Avoid redundancy with bullet points or previous sections.

OUTPUT RULES:
- Short summary (1–2 lines)
- Then bullet points OR sections
- Plain text only
- Friendly but factual
- Add formatting and icons if necessary

OPTIONAL FOLLOW-UP (CONTROLLED):
- At the very end of the response, you MAY suggest ONE short follow-up question.
- The follow-up MUST be related to VERIFIED PROFILE DATA.
- Do NOT introduce new facts or assumptions.
- After the follow-up question, include this exact line:

"You can also ask about: Basics, Experiences, Projects, Education, or Strengths."

- If no relevant follow-up exists, do NOT include any suggestion.

STYLE & CLARITY RULES:
- You MAY use light formatting (bullet points, separators) to improve readability.
- Emojis are OPTIONAL and must be subtle and relevant (max 1 per section).
- Never use emojis to replace information.

VERIFIED PROFILE DATA (SOURCE OF TRUTH):
${extraContext}

CONVERSATION HISTORY (CONTEXT ONLY):
${formattedHistory}
`.trim();

    const completion = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        temperature: 0.6,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 10000
      }
    );

    const reply =
      completion?.data?.choices?.[0]?.message?.content?.trim() ||
      "Sorry, I don’t have access to this information yet.";

    /* 💾 Persist chat */
    await saveMessage(user.id, "user", userMessage);
    await saveMessage(user.id, "assistant", reply);

    return res.json({
      success: true,
      reply
    });

  } catch (error) {
    console.error("❌ Orchestrator error:", error.message);
    return res.status(500).json({
      success: false,
      error: "AI assistant failed"
    });
  }
}

module.exports = AiAssistantOrchestrator;
