import {
  getIdTokenResult,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";

import { auth } from "@/services/firebase";

export async function hasAdminClaim(user: User): Promise<boolean> {
  const token = await getIdTokenResult(user);
  return token.claims.admin === true;
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<User> {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  const token = await getIdTokenResult(credential.user, true);

  if (token.claims.admin !== true) {
    await signOut(auth);
    throw new Error("This account is not authorized to manage products.");
  }

  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}
