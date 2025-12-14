const firestore = require("../../firebase-ms/connection");

async function addExperience(req, res) {
  try {
    const { userId, email, experiences } = req.body;

    /* -------------------------------------------------
     * 1. Identity validation
     * ------------------------------------------------- */
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier"
      });
    }

    const usersRef = firestore.collection("aiUsers");
    let userDoc = null;

    /* -------------------------------------------------
     * 2. Resolve user (userId → email fallback)
     * ------------------------------------------------- */
    if (userId) {
      const doc = await usersRef.doc(userId).get();
      if (doc.exists) userDoc = doc;
    }

    if (!userDoc) {
      const snapshot = await usersRef
        .where("email", "==", email.toLowerCase())
        .limit(1)
        .get();

      if (!snapshot.empty) {
        userDoc = snapshot.docs[0];
      }
    }

    if (!userDoc) {
      return res.status(403).json({
        success: false,
        error: "Access denied! User not found."
      });
    }

    const userData = userDoc.data();

    if (String(userData.status).toLowerCase() !== "owner") {
      return res.status(403).json({
        success: false,
        error:
          "Access denied! Only the product owner can make changes on this page."
      });
    }

    /* -------------------------------------------------
     * 3. Normalize payload (single OR list)
     * ------------------------------------------------- */
    const items = Array.isArray(experiences)
      ? experiences
      : [experiences];

    if (!items.length) {
      return res.status(400).json({
        success: false,
        error: "No experiences provided"
      });
    }

    /* -------------------------------------------------
     * 4. Firestore path
     * ai-assistant / aiProfiles / thiago / experiences / items
     * ------------------------------------------------- */
    const experiencesRef = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("experiences")
      .collection("items");

    const batch = firestore.batch();
    const createdItems = [];

    for (const item of items) {
      const { company, position, startDate, endDate, description } = item;

      if (!company || !position || !startDate) {
        return res.status(400).json({
          success: false,
          error: "Each experience requires company, position and startDate"
        });
      }

      const docRef = experiencesRef.doc();

      const newExperience = {
        company: company.trim(),
        position: position.trim(),
        startDate,
        endDate: endDate || null,
        description: description || "",
        createdBy: userDoc.id,
        createdAt: new Date().toISOString()
      };

      batch.set(docRef, newExperience);
      createdItems.push({ id: docRef.id, ...newExperience });
    }

    await batch.commit();

    /* -------------------------------------------------
     * 5. Success
     * ------------------------------------------------- */
    return res.status(200).json({
      success: true,
      count: createdItems.length,
      data: createdItems
    });

  } catch (error) {
    console.error("❌ addExperience error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to add experience"
    });
  }
}

module.exports = addExperience;
