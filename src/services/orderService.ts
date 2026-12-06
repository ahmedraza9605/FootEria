import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import { Order, OrderItem } from "@/store/ordersStore";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseOrderItem(value: unknown, orderId: string): OrderItem {
  if (!isRecord(value)) {
    throw new Error(`Order "${orderId}" contains an invalid item.`);
  }

  const image = value.image;
  const imageUri =
    typeof image === "string"
      ? image
      : isRecord(image) && typeof image.uri === "string"
        ? image.uri
        : null;

  if (
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.price !== "number" ||
    !Number.isFinite(value.price) ||
    typeof value.quantity !== "number" ||
    !Number.isInteger(value.quantity) ||
    value.quantity < 1 ||
    !imageUri ||
    (value.size !== undefined && typeof value.size !== "string")
  ) {
    throw new Error(`Order "${orderId}" contains an invalid item.`);
  }

  return {
    id: value.id,
    title: value.title,
    price: value.price,
    quantity: value.quantity,
    image: { uri: imageUri },
    ...(typeof value.size === "string" ? { size: value.size } : {}),
  };
}

function requiredString(
  value: Record<string, unknown>,
  field: string,
  orderId: string,
): string {
  const fieldValue = value[field];
  if (typeof fieldValue !== "string") {
    throw new Error(`Order "${orderId}" has an invalid "${field}" field.`);
  }
  return fieldValue;
}

function parseOrder(
  id: string,
  value: unknown,
  customerUid: string,
): Order {
  if (!isRecord(value) || value.customerUid !== customerUid) {
    throw new Error(`Order "${id}" does not belong to the signed-in customer.`);
  }

  if (
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    typeof value.subtotal !== "number" ||
    !Number.isFinite(value.subtotal) ||
    typeof value.deliveryFee !== "number" ||
    !Number.isFinite(value.deliveryFee) ||
    typeof value.total !== "number" ||
    !Number.isFinite(value.total)
  ) {
    throw new Error(`Order "${id}" has an invalid format.`);
  }

  const orderNumber = requiredString(value, "orderNumber", id);
  const customerName = requiredString(value, "customerName", id);
  const phoneNumber = requiredString(value, "phoneNumber", id);
  const address = requiredString(value, "address", id);
  const city = requiredString(value, "city", id);
  const postalCode = requiredString(value, "postalCode", id);
  const createdAt = requiredString(value, "createdAt", id);

  return {
    id,
    customerUid,
    orderNumber,
    customerName,
    phoneNumber,
    address,
    city,
    postalCode,
    items: value.items.map((item) => parseOrderItem(item, id)),
    subtotal: value.subtotal,
    deliveryFee: value.deliveryFee,
    total: value.total,
    createdAt,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown Firestore error";
}

export async function createCustomerOrder(
  order: Omit<Order, "id">,
): Promise<Order> {
  try {
    const orderRef = await addDoc(collection(db, "orders"), order);
    return { ...order, id: orderRef.id };
  } catch (error: unknown) {
    throw new Error(`Failed to save your order to Firebase: ${errorMessage(error)}`);
  }
}

export async function fetchCustomerOrders(
  customerUid: string,
): Promise<Order[]> {
  try {
    const ordersQuery = query(
      collection(db, "orders"),
      where("customerUid", "==", customerUid),
    );
    const snapshot = await getDocs(ordersQuery);
    return snapshot.docs
      .map((orderDocument) =>
        parseOrder(orderDocument.id, orderDocument.data(), customerUid),
      )
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  } catch (error: unknown) {
    throw new Error(`Failed to load your Firebase orders: ${errorMessage(error)}`);
  }
}
