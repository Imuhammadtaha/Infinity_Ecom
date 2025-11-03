import admin from "firebase-admin";
import serviceAccount from "../config/infinity-ecommerece-firebase-adminsdk-3axaj-3e207bb3d2.json" assert { type: "json" };

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://infinity-ecommerece-default-rtdb.firebaseio.com",
  storageBucket: "gs://infinity-ecommerece.appspot.com",
});

const auth = admin.auth();
const db = admin.firestore();
const bucket = admin.storage().bucket();

export { auth, db, bucket };
