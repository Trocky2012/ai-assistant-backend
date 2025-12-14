const firestore = require("../../firebase-ms/connection");
const mailgunClient = require("../../config/mailgunClient");

/**
 * Basic email validation (intentionally simple)
 */
function isValidEmail(email) {
  if (!email) return false;

  const normalized = email.toLowerCase();

  // must contain @ and .
  if (!normalized.includes("@") || !normalized.includes(".")) return false;

  // block obvious fake/test emails
  if (normalized.includes("test")) return false;

  // very basic regex (no special chars weirdness)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(normalized);
}

/**
 * 6-digit numeric code
 */
function generateAccessCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sendAccessCode(req, res) {
  try {
    const { email } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email address"
      });
    }

    const usersRef = firestore.collection("aiUsers");

    // 🔍 Check if user already exists
    const snapshot = await usersRef
      .where("email", "==", email.toLowerCase())
      .limit(1)
      .get();

    let userId;
    let userRef;

    // 🔐 Generate code + expiration
    const accessCode = generateAccessCode();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    if (snapshot.empty) {
      // 🆕 Create new user
      const newUser = {
        email: email.toLowerCase(),
        status: "user",
        accessCode,
        accessCodeExpiresAt: expiresAt,
        createdAt: new Date().toISOString()
      };

      const docRef = await usersRef.add(newUser);
      userId = docRef.id;
      userRef = docRef;

      console.log(`🆕 New user created: ${userId}`);

    } else {
      // 👤 Existing user → update code
      const doc = snapshot.docs[0];
      userId = doc.id;
      userRef = usersRef.doc(userId);

      await userRef.update({
        accessCode,
        accessCodeExpiresAt: expiresAt
      });

      console.log(`🔁 Access code refreshed for user: ${userId}`);
    }

    // ✉️ Send email
    await mailgunClient.messages.create(process.env.MAILGUN_DOMAIN, {
      from: process.env.MAILGUN_FROM,
      to: email,
      subject: "Your AI Assistant Access Code",
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;max-width:520px;margin:0 auto;">
          <h2 style="font-weight:600;">Your access code</h2>

          <p>Use the code below to access the AI Assistant:</p>

          <div style="
            margin: 24px 0;
            padding: 20px;
            text-align: center;
            font-size: 32px;
            font-weight: 700;
            letter-spacing: 6px;
            background: #f5f5f7;
            border-radius: 12px;
          ">
            ${accessCode}
          </div>

          <p>This code expires in <strong>10 minutes</strong>.</p>

          <p style="color:#666;font-size:12px;margin-top:32px;">
            If you didn’t request this code, you can safely ignore this email.
          </p>
        </div>
      `
    });

    return res.status(200).json({
      success: true,
      message: "Access code sent",
      userId // optional, useful for logs / debugging
    });

  } catch (error) {
    console.error("❌ sendAccessCode error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to send access code"
    });
  }
}

module.exports = sendAccessCode;
