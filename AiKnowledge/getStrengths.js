const firestore = require("../../firebase-ms/connection");

async function getStrengths(req, res) {
  try {
    const snapshot = await firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("strengths")
      .collection("items")
      .orderBy("createdAt", "asc")
      .get();

    const items = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return res.json({
      success: true,
      items
    });

  } catch (err) {
    console.error("❌ getStrengths:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to load strengths"
    });
  }
}

module.exports = getStrengths;
