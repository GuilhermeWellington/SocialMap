import admin from 'firebase-admin';
import { env } from './env';

if (env.firebase.projectId && env.firebase.clientEmail && env.firebase.privateKey) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey.replace(/\\n/g, '\n'),
    }),
  });
}

export const firebaseAuth = admin.auth;
