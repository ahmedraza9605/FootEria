import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import { TEMP_PRODUCTS } from "@/data/temporaryProducts";
import { Product, ProductWriteInput } from "@/types/product";

export const PRODUCT_CATEGORIES = [
  "Men's Leather Shoes",
  "Men's Jackets",
  "Women's Jackets",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  data: Record<string, unknown>,
  field: string,
  documentId: string,
): string {
  const value = data[field];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Product "${documentId}" has an invalid "${field}" field.`);
  }
  return value;
}

function optionalNumber(
  value: unknown,
  field: string,
  documentId: string,
): number {
  if (value === undefined || value === null) {
    return 0;
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Product "${documentId}" has an invalid "${field}" field.`);
  }
  return value;
}

function optionalSizes(value: unknown, documentId: string): string[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (
    !Array.isArray(value) ||
    !value.every(
      (size) => typeof size === "string" && size.trim().length > 0,
    )
  ) {
    throw new Error(`Product "${documentId}" has invalid "sizes" data.`);
  }
  return value;
}

function optionalStock(value: unknown, documentId: string): number {
  const stock = optionalNumber(value, "stock", documentId);
  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error(`Product "${documentId}" has invalid "stock" data.`);
  }
  return stock;
}

function optionalFeatured(value: unknown, documentId: string): boolean {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value !== "boolean") {
    throw new Error(`Product "${documentId}" has invalid "featured" data.`);
  }
  return value;
}

function requiredNumber(
  value: unknown,
  field: string,
  documentId: string,
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Product "${documentId}" has an invalid "${field}" field.`);
  }
  return value;
}

function mapFirestoreProduct(
  documentId: string,
  data: Record<string, unknown>,
): Product {
  const image = data.image;
  const imageUri =
    typeof image === "string"
      ? image
      : isRecord(image) && typeof image.uri === "string"
        ? image.uri
        : null;

  if (!imageUri || imageUri.trim().length === 0) {
    throw new Error(`Product "${documentId}" has an invalid "image" field.`);
  }

  const rawRating = data.rating;
  const ratingData = isRecord(rawRating) ? rawRating : null;
  const rating = optionalNumber(
    ratingData ? ratingData.rate : rawRating,
    "rating",
    documentId,
  );
  const ratingCount = optionalNumber(
    data.ratingCount ?? ratingData?.count,
    "ratingCount",
    documentId,
  );

  return {
    id: documentId,
    title: requiredString(data, "title", documentId),
    price: requiredNumber(data.price, "price", documentId),
    description: requiredString(data, "description", documentId),
    category: requiredString(data, "category", documentId),
    image: { uri: imageUri },
    rating,
    ratingCount,
    sizes: optionalSizes(data.sizes, documentId),
    stock: optionalStock(data.stock, documentId),
    featured: optionalFeatured(data.featured, documentId),
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown Firestore error";
}

function validateProductInput(input: ProductWriteInput): ProductWriteInput {
  const title = input.title.trim();
  const description = input.description.trim();
  const category = input.category.trim();
  const imageUri = input.image.uri.trim();

  if (!title) throw new Error("Product name is required.");
  if (!description) throw new Error("Product description is required.");
  if (!PRODUCT_CATEGORIES.some((value) => value === category)) {
    throw new Error("Choose a valid product category.");
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    throw new Error("Product price must be greater than zero.");
  }
  if (!imageUri) throw new Error("Product image URL is required.");
  let parsedImageUrl: URL;
  try {
    parsedImageUrl = new URL(imageUri);
  } catch {
    throw new Error("Enter a valid product image URL.");
  }
  if (parsedImageUrl.protocol !== "http:" && parsedImageUrl.protocol !== "https:") {
    throw new Error("Product image URL must use HTTP or HTTPS.");
  }
  if (
    input.sizes.length === 0 ||
    input.sizes.some((size) => size.trim().length === 0)
  ) {
    throw new Error("Enter at least one available size.");
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    throw new Error("Available stock must be a non-negative whole number.");
  }
  if (typeof input.featured !== "boolean") {
    throw new Error("Choose whether the product is featured.");
  }

  return {
    ...input,
    title,
    description,
    category,
    image: { uri: imageUri },
    sizes: input.sizes.map((size) => size.trim()),
  };
}

function toFirestoreProduct(
  input: ProductWriteInput,
  rating = 0,
  ratingCount = 0,
) {
  return {
    title: input.title,
    price: input.price,
    description: input.description,
    category: input.category,
    image: input.image.uri,
    sizes: input.sizes,
    stock: input.stock,
    featured: input.featured,
    rating,
    ratingCount,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, "products"));
    return snapshot.docs.map((productDoc) =>
      mapFirestoreProduct(productDoc.id, productDoc.data()),
    );
  } catch (error: unknown) {
    throw new Error(`Failed to fetch products from Firestore: ${errorMessage(error)}`);
  }
}

export async function createProduct(
  input: ProductWriteInput,
): Promise<Product> {
  const validInput = validateProductInput(input);
  try {
    const productRef = await addDoc(
      collection(db, "products"),
      toFirestoreProduct(validInput),
    );
    return {
      id: productRef.id,
      ...validInput,
      rating: 0,
      ratingCount: 0,
    };
  } catch (error: unknown) {
    throw new Error(`Failed to add product to Firestore: ${errorMessage(error)}`);
  }
}

export async function updateProduct(product: Product): Promise<void> {
  const { id, rating, ratingCount, ...input } = product;
  const validInput = validateProductInput(input);
  try {
    await updateDoc(
      doc(db, "products", id),
      toFirestoreProduct(validInput, rating, ratingCount),
    );
  } catch (error: unknown) {
    throw new Error(`Failed to update product "${id}": ${errorMessage(error)}`);
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "products", id));
  } catch (error: unknown) {
    throw new Error(`Failed to delete product "${id}": ${errorMessage(error)}`);
  }
}

export async function fetchProductById(id: string): Promise<Product> {
  const temporaryProduct = TEMP_PRODUCTS.find((product) => product.id === id);
  if (temporaryProduct) {
    return temporaryProduct;
  }

  try {
    const snapshot = await getDoc(doc(db, "products", id));
    if (!snapshot.exists()) {
      throw new Error(`Product "${id}" was not found in Firestore.`);
    }
    return mapFirestoreProduct(snapshot.id, snapshot.data());
  } catch (error: unknown) {
    throw new Error(`Failed to fetch product "${id}": ${errorMessage(error)}`);
  }
}
