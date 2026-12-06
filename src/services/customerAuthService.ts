import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
  validatePassword,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
} from "firebase/firestore";

import { auth, db } from "@/services/firebase";

export type CustomerProfile = {
  uid: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  createdAt: Timestamp;
};

export type CustomerRegistration = {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
};

export class CustomerProfileSaveError extends Error {
  readonly user: User;

  constructor(user: User, cause: unknown) {
    const detail =
      cause instanceof Error ? ` ${cause.message}` : " Please try again.";
    super(
      `Your account was created, but your customer profile could not be saved.${detail}`,
    );
    this.name = "CustomerProfileSaveError";
    this.user = user;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeMobileNumber(value: string): string {
  return value.trim().replace(/[\s()-]/g, "");
}

export function isValidMobileNumber(value: string): boolean {
  return /^\+?\d{7,15}$/.test(normalizeMobileNumber(value));
}

export async function validateCustomerPassword(password: string): Promise<void> {
  const result = await validatePassword(auth, password);
  if (!result.isValid) {
    throw new Error(
      "Password does not meet the Firebase password requirements. Please choose a stronger password.",
    );
  }
}

export async function saveCustomerProfile(
  user: User,
  registration: Pick<CustomerRegistration, "fullName" | "email" | "mobileNumber">,
): Promise<void> {
  const email = user.email ?? registration.email.trim().toLowerCase();
  if (!email) {
    throw new Error("A verified email address is required for the customer profile.");
  }

  try {
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      fullName: registration.fullName.trim(),
      email,
      mobileNumber: normalizeMobileNumber(registration.mobileNumber),
      createdAt: serverTimestamp(),
    });
  } catch (error: unknown) {
    throw new CustomerProfileSaveError(user, error);
  }
}

export async function registerCustomer(
  registration: CustomerRegistration,
): Promise<User> {
  const email = registration.email.trim().toLowerCase();
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    registration.password,
  );

  await saveCustomerProfile(credential.user, { ...registration, email });

  return credential.user;
}

export async function signInCustomer(
  email: string,
  password: string,
): Promise<User> {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password,
  );
  return credential.user;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function signOutCustomer(): Promise<void> {
  await signOut(auth);
}

export async function getCustomerProfile(
  uid: string,
): Promise<CustomerProfile | null> {
  const profileSnapshot = await getDoc(doc(db, "users", uid));
  if (!profileSnapshot.exists()) {
    return null;
  }

  const data = profileSnapshot.data();
  if (
    !isRecord(data) ||
    data.uid !== uid ||
    typeof data.fullName !== "string" ||
    typeof data.email !== "string" ||
    typeof data.mobileNumber !== "string" ||
    !(data.createdAt instanceof Timestamp)
  ) {
    throw new Error("Your saved customer profile has an invalid format.");
  }

  return {
    uid,
    fullName: data.fullName,
    email: data.email,
    mobileNumber: data.mobileNumber,
    createdAt: data.createdAt,
  };
}

export function customerAuthErrorMessage(error: unknown): string {
  if (error instanceof CustomerProfileSaveError) {
    return error.message;
  }
  if (!isRecord(error) || typeof error.code !== "string") {
    return error instanceof Error ? error.message : "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email address or password is incorrect.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "Password does not meet the Firebase password requirements.";
    case "auth/network-request-failed":
      return "Unable to connect to Firebase. Check your internet connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a while and try again.";
    case "permission-denied":
    case "firestore/permission-denied":
      return "Firebase denied access to the customer profile. Check the deployed Firestore rules.";
    default:
      return error.message && typeof error.message === "string"
        ? error.message
        : "Unable to complete the request. Please try again.";
  }
}
