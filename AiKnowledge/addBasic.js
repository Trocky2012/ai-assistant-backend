const firestore = require("../../firebase-ms/connection");

async function addBasic(req, res) {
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
        error: "Only the product owner can modify basics"
      });
    }

    /* -------------------------------------------------
     * 3. Firestore ref
     * ------------------------------------------------- */
    const basicsRef = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("basics")
      .collection("items");

    /* -------------------------------------------------
     * 4A. JSON LIST MODE
     * ------------------------------------------------- */
    if (Array.isArray(items)) {
      const batch = firestore.batch();

      items.forEach((item, index) => {
        if (!item.key || !item.value) {
          throw new Error(
            `Invalid item at index ${index}. Each item must have key and value`
          );
        }

        const docRef = basicsRef.doc();
        batch.set(docRef, {
          key: item.key.trim(),
          value: item.value.trim(),
          createdBy: userDoc.id,
          createdAt: new Date().toISOString()
        });
      });

      await batch.commit();

      return res.json({
        success: true,
        count: items.length
      });
    }

    /* -------------------------------------------------
     * 4B. SINGLE ITEM MODE
     * ------------------------------------------------- */
    if (!key || !value) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: key, value"
      });
    }

    const docRef = await basicsRef.add({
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
    console.error("❌ addBasic:", err.message);
    return res.status(500).json({
      success: false,
      error: err.message || "Failed to add basic"
    });
  }
}

module.exports = addBasic;
