// ai-assistant-api/Auth/checkAccess.js
const firestore = require("../../firebase-ms/connection");

async function checkAccess(req, res) {
    try {
        const { email, accessCode } = req.body;

        if (!email || !accessCode) {
            return res.status(400).json({
                success: false,
                error: "Email and access code are required"
            });
        }

        const usersRef = firestore.collection("aiUsers");

        const snapshot = await usersRef
            .where("email", "==", email.toLowerCase())
            .limit(1)
            .get();

        if (snapshot.empty) {
            return res.status(403).json({
                success: false,
                error: "Invalid access"
            });
        }

        const userDoc = snapshot.docs[0];
        const user = userDoc.data();

        if (
            !user.accessCode ||
            user.accessCode !== accessCode ||
            Date.now() > user.accessCodeExpiresAt
        ) {
            return res.status(403).json({
                success: false,
                error: "Invalid or expired access code"
            });
        }

        // ✅ Cleanup after successful login
        await userDoc.ref.update({
            accessCode: null,
            accessCodeExpiresAt: null,
            lastLogin: new Date().toISOString()
        });

        return res.json({
            success: true,
            user: {
                id: userDoc.id,
                email: user.email,
                status: user.status
            }
        });


    } catch (error) {
        console.error("❌ checkAccess error:", error);
        return res.status(500).json({
            success: false,
            error: "Authentication failed"
        });
    }
}

module.exports = checkAccess;
