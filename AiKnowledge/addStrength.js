const firestore = require("../../firebase-ms/connection");

async function addStrength(req, res) {
  try {
    const { userId, email, key, value, items } = req.body;

    /* -------------------------------------------------
     * 1. Identity validation
     * ------------------------------------------------- */
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier"
      });
    }

    /* -------------------------------------------------
     * 2. Resolve user (userId → email fallback)
     * ------------------------------------------------- */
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

    if (!userDoc) {
      return res.status(403).json({
        success: false,
        error: "Access denied"
      });
    }

    if (String(userDoc.data().status).toLowerCase() !== "owner") {
      return res.status(403).json({
        success: false,
        error: "Only the product owner can modify strengths"
      });
    }

    /* -------------------------------------------------
     * 3. Firestore reference
     * ------------------------------------------------- */
    const strengthsRef = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("strengths")
      .collection("items");

    /* -------------------------------------------------
     * 4. JSON MODE (array of strengths)
     * ------------------------------------------------- */
    if (Array.isArray(items)) {
      if (items.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Strengths list is empty"
        });
      }

      const batch = firestore.batch();

      items.forEach((item) => {
        if (!item.key || !item.value) return;

        const docRef = strengthsRef.doc();
        batch.set(docRef, {
          key: String(item.key).trim(),
          value: String(item.value).trim(),
          createdBy: userDoc.id,
          createdAt: new Date().toISOString()
        });
      });

      await batch.commit();

      return res.json({
        success: true,
        mode: "json",
        count: items.length
      });
    }

    /* -------------------------------------------------
     * 5. SINGLE MODE
     * ------------------------------------------------- */
    if (!key || !value) {
      return res.status(400).json({
        success: false,
        error: "Missing key or value"
      });
    }

    const docRef = await strengthsRef.add({
      key: key.trim(),
      value: value.trim(),
      createdBy: userDoc.id,
      createdAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      id: docRef.id
    });

  } catch (err) {
    console.error("❌ addStrength:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to add strength"
    });
  }
}

module.exports = addStrength;
