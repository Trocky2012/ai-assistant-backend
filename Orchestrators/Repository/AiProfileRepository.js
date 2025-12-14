const firestore = require("../../../firebase-ms/connection");

/* -------------------------------------------------
 * Firestore root
 * /ai-assistant/aiProfiles/thiago
 * ------------------------------------------------- */
const PROFILE_ROOT = firestore
  .collection("ai-assistant")
  .doc("aiProfiles")
  .collection("thiago");

/* -------------------------------------------------
 * In-memory cache
 * ------------------------------------------------- */
let cache = null;
let lastLoad = 0;

// Cache Time-To-Live (ms)
const TTL = 60 * 1000; // 1 minute

/* -------------------------------------------------
 * Internal helper
 * ------------------------------------------------- */
async function getCollection(name) {
  const snap = await PROFILE_ROOT
    .doc(name)
    .collection("items")
    .get();

  const data = snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));

//   console.log(`[Firestore] Loaded "${name}" → ${data.length} items`);
  return data;
}

/* -------------------------------------------------
 * Load full profile from Firestore
 * ------------------------------------------------- */
async function loadProfileFromFirestore() {
//   console.log("[Firestore] 🔄 Loading full AI profile from Firestore...");

  return {
    basics: await getCollection("basics"),
    experiences: await getCollection("experiences"),
    projects: await getCollection("projects"),
    strengths: await getCollection("strengths"),
    education: await getCollection("education")
  };
}

/* -------------------------------------------------
 * Public API — cached profile
 * ------------------------------------------------- */
async function getProfile() {
  const now = Date.now();

  // Use cache if valid
  if (cache && now - lastLoad < TTL) {
    // console.log("[Firestore] ✅ Using cached AI profile");
    return cache;
  }

  // Reload cache
  cache = await loadProfileFromFirestore();
  lastLoad = now;

  console.log("[Firestore] ✅ AI profile cached");
  return cache;
}

/* -------------------------------------------------
 * Optional helpers (granular access)
 * ------------------------------------------------- */
async function getBasics() {
  return (await getProfile()).basics;
}

async function getExperiences() {
  return (await getProfile()).experiences;
}

async function getProjects() {
  return (await getProfile()).projects;
}

async function getStrengths() {
  return (await getProfile()).strengths;
}

async function getEducation() {
  return (await getProfile()).education;
}

/* -------------------------------------------------
 * Exports
 * ------------------------------------------------- */
module.exports = {
  getProfile,
  getBasics,
  getExperiences,
  getProjects,
  getStrengths,
  getEducation
};
