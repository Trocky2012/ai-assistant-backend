const firestore = require("../../firebase-ms/connection");

async function deleteBasic(req, res) {
  try {
    const { userId, email, id } = req.body;

    if (!email || !id) {
      return res.status(400).json({
        success: false,
        error: "Missing parameters"
      });
    }

    const usersRef = firestore.collection("aiUsers");
    let userDoc = null;

    if (userId) {
      const doc = await usersRef.doc(userId).get();
      if (doc.exists) userDoc = doc;
    }

    if (!userDoc) {
      const snap = await usersRef
        .where("email", "==", email.toLowerCase())
        .limit(1)
        .get();

      if (!snap.empty) userDoc = snap.docs[0];
    }

    if (!userDoc || String(userDoc.data().status).toLowerCase() !== "owner") {
      return res.status(403).json({
        success: false,
        error: "Access denied"
      });
    }

    await firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("basics")
      .collection("items")
      .doc(id)
      .delete();

    return res.json({ success: true });

  } catch (err) {
    console.error("❌ deleteBasic:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to delete basic"
    });
  }
}

module.exports = deleteBasic;
