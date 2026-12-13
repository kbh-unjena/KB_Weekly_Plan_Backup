const admin = require('firebase-admin');
const fs = require('fs');

const serviceAccount = JSON.parse(process.env.FIREBASE_KEY);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function backupFirestore() {
  const collections = await db.listCollections();
  const data = {};
  for (const col of collections) {
    const snapshot = await col.get();
    data[col.id] = {};
    snapshot.forEach(doc => {
      data[col.id][doc.id] = doc.data();
    });
  }
  fs.writeFileSync('firestore_backup.json', JSON.stringify(data, null, 2));
  console.log('Firestore 백업 완료!');
}

backupFirestore();
