const firestore = require("../../firebase-ms/connection");

async function getBasics(req, res) {
  try {
    const ref = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("basics")
      .collection("items");

    const snapshot = await ref.orderBy("createdAt").get();

    const items = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return res.json({
      success: true,
      items
    });

  } catch (err) {
    console.error("❌ getBasics:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to load basics"
    });
  }
}

module.exports = getBasics;
