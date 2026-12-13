const admin = require('firebase-admin');
const fs = require('fs');

const serviceAccount = JSON.parse(process.env.FIREBASE_KEY);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

// 1. Firestore (데이터베이스) 백업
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
  console.log('1. Firestore 백업 완료');
}

// 2. Authentication (회원 목록) 백업
async function backupAuth() {
  const users = [];
  let nextPageToken;
  do {
    const listUsersResult = await auth.listUsers(1000, nextPageToken);
    listUsersResult.users.forEach((userRecord) => {
      users.push(userRecord.toJSON());
    });
    nextPageToken = listUsersResult.pageToken;
  } while (nextPageToken);

  fs.writeFileSync('auth_backup.json', JSON.stringify(users, null, 2));
  console.log('2. 회원 목록 백업 완료');
}

async function runAll() {
  await backupFirestore();
  await backupAuth();
  console.log('모든 백업 완료!');
}

runAll();
