import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

const PROJECT_ID = "demo-shopease";
const RULES = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");

let testEnvironment;

const validProduct = {
  title: "Leather Shoe",
  price: 2500,
  description: "Leather shoes",
  category: "Men's Leather Shoes",
  image: "https://example.com/shoe.jpg",
  sizes: ["40", "41"],
  stock: 5,
  featured: false,
  rating: 0,
  ratingCount: 0,
};

const validCustomerProfile = {
  uid: "customer-1",
  fullName: "ShopEase Customer",
  email: "customer@example.com",
  mobileNumber: "+923001234567",
  createdAt: new Date(),
};

const validOrder = {
  customerUid: "customer-1",
  orderNumber: "ORD-123456",
  customerName: "ShopEase Customer",
  phoneNumber: "+923001234567",
  address: "123 Main Street, Gulberg",
  city: "Lahore",
  postalCode: "54000",
  items: [
    {
      id: "shoe-1",
      title: "Leather Shoe",
      price: 2500,
      quantity: 1,
      size: "41",
      image: { uri: "https://example.com/shoe.jpg" },
    },
  ],
  subtotal: 2500,
  deliveryFee: 250,
  total: 2750,
  createdAt: new Date().toISOString(),
};

before(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: RULES },
  });
});

beforeEach(async () => {
  await testEnvironment.clearFirestore();
});

after(async () => {
  await testEnvironment.cleanup();
});

test("public users can read products but cannot write them", async () => {
  const publicDb = testEnvironment.unauthenticatedContext().firestore();
  const customerDb = testEnvironment
    .authenticatedContext("customer")
    .firestore();

  await assertSucceeds(getDocs(collection(publicDb, "products")));
  await assertFails(
    setDoc(doc(publicDb, "products", "public-write"), validProduct),
  );
  await assertFails(
    setDoc(doc(customerDb, "products", "customer-write"), validProduct),
  );
});

test("only admins can create, update, and delete valid products", async () => {
  const adminDb = testEnvironment
    .authenticatedContext("store-owner", { admin: true })
    .firestore();
  const productRef = doc(adminDb, "products", "shoe-1");

  await assertSucceeds(setDoc(productRef, validProduct));
  await assertSucceeds(updateDoc(productRef, { price: 3000 }));
  await assertSucceeds(deleteDoc(productRef));
});

test("admins cannot write products that violate the product schema", async () => {
  const adminDb = testEnvironment
    .authenticatedContext("store-owner", { admin: true })
    .firestore();

  await assertFails(
    setDoc(doc(adminDb, "products", "invalid-product"), {
      ...validProduct,
      price: -1,
    }),
  );
});

test("customers can create and read only their own profile", async () => {
  const ownerDb = testEnvironment
    .authenticatedContext("customer-1", { email: "customer@example.com" })
    .firestore();
  const otherDb = testEnvironment
    .authenticatedContext("customer-2", { email: "other@example.com" })
    .firestore();
  const profileRef = doc(ownerDb, "users", "customer-1");

  await assertSucceeds(setDoc(profileRef, validCustomerProfile));
  await assertSucceeds(getDoc(profileRef));
  await assertFails(getDoc(doc(otherDb, "users", "customer-1")));
  await assertFails(getDocs(collection(ownerDb, "users")));
  await assertFails(updateDoc(profileRef, { fullName: "Changed Name" }));
  await assertFails(deleteDoc(profileRef));
});

test("customer profile creation rejects unauthenticated, mismatched, and extra data", async () => {
  const publicDb = testEnvironment.unauthenticatedContext().firestore();
  const customerDb = testEnvironment
    .authenticatedContext("customer-1", { email: "customer@example.com" })
    .firestore();

  await assertFails(
    setDoc(doc(publicDb, "users", "customer-1"), validCustomerProfile),
  );
  await assertFails(
    setDoc(doc(customerDb, "users", "other-user"), {
      ...validCustomerProfile,
      uid: "other-user",
    }),
  );
  await assertFails(
    setDoc(doc(customerDb, "users", "customer-1"), {
      ...validCustomerProfile,
      password: "must-not-be-saved",
    }),
  );
  await assertFails(
    setDoc(doc(customerDb, "users", "customer-1"), {
      ...validCustomerProfile,
      email: "someone-else@example.com",
    }),
  );
});

test("customers can create and query only their own orders", async () => {
  const ownerDb = testEnvironment.authenticatedContext("customer-1").firestore();
  const otherDb = testEnvironment.authenticatedContext("customer-2").firestore();
  const orderRef = doc(ownerDb, "orders", "order-1");

  await assertSucceeds(setDoc(orderRef, validOrder));
  await assertSucceeds(getDoc(orderRef));
  await assertFails(getDoc(doc(otherDb, "orders", "order-1")));
  await assertSucceeds(
    getDocs(query(collection(ownerDb, "orders"), where("customerUid", "==", "customer-1"))),
  );
  await assertFails(
    getDocs(query(collection(otherDb, "orders"), where("customerUid", "==", "customer-1"))),
  );
  await assertFails(getDocs(collection(ownerDb, "orders")));
  await assertFails(updateDoc(orderRef, { total: 0 }));
  await assertFails(deleteDoc(orderRef));
});

test("order creation rejects unauthenticated, mismatched, and invalid orders", async () => {
  const publicDb = testEnvironment.unauthenticatedContext().firestore();
  const customerDb = testEnvironment.authenticatedContext("customer-1").firestore();

  await assertFails(
    setDoc(doc(publicDb, "orders", "public-order"), validOrder),
  );
  await assertFails(
    setDoc(doc(customerDb, "orders", "other-order"), {
      ...validOrder,
      customerUid: "customer-2",
    }),
  );
  await assertFails(
    setDoc(doc(customerDb, "orders", "invalid-order"), {
      ...validOrder,
      postalCode: "123",
    }),
  );
  await assertFails(
    setDoc(doc(customerDb, "orders", "extra-data"), {
      ...validOrder,
      admin: true,
    }),
  );
});
