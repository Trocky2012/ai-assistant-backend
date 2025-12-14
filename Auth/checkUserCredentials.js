const firestore = require("../../firebase-ms/connection");

async function checkUserCredentials(req, res) {
  try {
    const { userId, email } = req.body;

    // 🔐 Email is mandatory, userId is optional
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier"
      });
    }

    const usersRef = firestore.collection("aiUsers");
    let userDoc = null;

    // 1️⃣ Try userId first (if provided)
    if (userId) {
      const doc = await usersRef.doc(userId).get();
      if (doc.exists) {
        userDoc = doc;
      }
    }

    // 2️⃣ Always fallback to email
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
        error: "User not found"
      });
    }

    const user = userDoc.data();
    const canEdit = String(user.status).toLowerCase() === "owner";

    return res.json({
      success: true,
      canEdit,
      user: {
        id: userDoc.id,
        email: user.email,
        status: user.status
      }
    });

  } catch (err) {
    console.error("❌ checkUserCredentials:", err);
    return res.status(500).json({
      success: false,
      error: "Credential validation failed"
    });
  }
}

module.exports = checkUserCredentials;
