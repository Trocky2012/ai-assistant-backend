// ai-assistant-api/Education/addEducation.js
const firestore = require("../../firebase-ms/connection");

async function addEducation(req, res) {
  try {
    const {
      userId,
      email,
      institution,
      course,
      level,
      country,
      duration
    } = req.body;

    /* -------------------- Identity -------------------- */
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier"
      });
    }

    const usersRef = firestore.collection("aiUsers");
    let userDoc = null;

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
        error: "Access denied"
      });
    }

    const user = userDoc.data();

    if (String(user.status).toLowerCase() !== "owner") {
      return res.status(403).json({
        success: false,
        error: "Only the product owner can add education"
      });
    }

    /* -------------------- Validation -------------------- */
    if (!institution || !course || !level || !country || !duration) {
      return res.status(400).json({
        success: false,
        error: "All education fields are required"
      });
    }

    /* -------------------- Firestore -------------------- */
    const educationRef = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("education")
      .collection("items");

    const newEducation = {
      institution: institution.trim(),
      course: course.trim(),
      level: level.trim(),
      country: country.trim(),
      duration: duration.trim(),
      createdBy: userDoc.id,
      createdAt: new Date().toISOString()
    };

    const docRef = await educationRef.add(newEducation);

    return res.status(200).json({
      success: true,
      id: docRef.id,
      data: newEducation
    });

  } catch (error) {
    console.error("❌ addEducation error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to add education"
    });
  }
}

module.exports = addEducation;
