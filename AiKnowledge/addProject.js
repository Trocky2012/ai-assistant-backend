// ai-assistant-api/AiKnowledge/addProject.js
const firestore = require("../../firebase-ms/connection");

async function addProject(req, res) {
  try {
    const { userId, email, projects } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing user identifier"
      });
    }

    if (!Array.isArray(projects) || projects.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Projects payload must be a non-empty array"
      });
    }

    /* -------------------- Resolve user -------------------- */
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
        error: "Access denied! User not found."
      });
    }

    const userData = userDoc.data();

    if (String(userData.status).toLowerCase() !== "owner") {
      return res.status(403).json({
        success: false,
        error: "Access denied! Only the product owner can make changes."
      });
    }

    /* -------------------- Firestore path -------------------- */
    const projectsRef = firestore
      .collection("ai-assistant")
      .doc("aiProfiles")
      .collection("thiago")
      .doc("projects")
      .collection("items");

    const batch = firestore.batch();
    const createdAt = new Date().toISOString();

    projects.forEach((project) => {
      if (
        !project.projectName ||
        !project.technologies ||
        !project.duration
      ) {
        throw new Error("Missing required project fields");
      }

      const docRef = projectsRef.doc();

      batch.set(docRef, {
        projectName: project.projectName.trim(),
        technologies: project.technologies.trim(),
        duration: project.duration.trim(),
        description: project.description || "",
        createdBy: userDoc.id,
        createdAt
      });
    });

    await batch.commit();

    return res.status(200).json({
      success: true,
      count: projects.length
    });

  } catch (error) {
    console.error("❌ addProject error:", error.message);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to add project"
    });
  }
}

module.exports = addProject;
