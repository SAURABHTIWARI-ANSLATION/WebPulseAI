require('dotenv').config({ path: '/Users/saurabh/Desktop/WebPulse/webpulse-backend/.env' });
const { getFirestore } = require('/Users/saurabh/Desktop/WebPulse/webpulse-backend/src/config/firebase');
async function check() {
    const db = getFirestore();
    const all = await db.collection("scans").get();
    console.log("Scans in DB:");
    all.forEach(d => console.log(d.id, d.data().url, d.data().status));
    process.exit(0);
}
check();
