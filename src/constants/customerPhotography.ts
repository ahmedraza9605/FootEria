import { ImageSourcePropType } from "react-native";

export const CUSTOMER_HERO_IMAGE = {
  uri: "https://images.unsplash.com/photo-1603191659812-ee978eeeef76?auto=format&fit=crop&w=1800&q=85",
};

export const CUSTOMER_HERO_FALLBACK = require("../../assets/images/catalog/shoes-brown-02.jpg");

export const CUSTOMER_CATEGORY_IMAGES = {
  "Men's Leather Shoes": {
    uri: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1200&q=85",
  },
  "Men's Jackets": {
    uri: "https://images.unsplash.com/photo-1617114919297-3c8ddb01f599?auto=format&fit=crop&w=1200&q=85",
  },
  "Women's Jackets": {
    uri: "https://images.unsplash.com/photo-1632149877166-f75d49000351?auto=format&fit=crop&w=1200&q=85",
  },
} as const;

export const CUSTOMER_CATEGORY_FALLBACKS: Record<
  keyof typeof CUSTOMER_CATEGORY_IMAGES,
  ImageSourcePropType
> = {
  "Men's Leather Shoes": require("../../assets/images/catalog/shoes-brown-01.jpg"),
  "Men's Jackets": require("../../assets/images/catalog/mens-jacket-tan.jpg"),
  "Women's Jackets": require("../../assets/images/catalog/womens-coat-white.jpg"),
};

const remoteImageFallbacks: Record<string, ImageSourcePropType> = {
  "photo-1614252235316-8c857d38b5f4": require("../../assets/images/catalog/shoes-brown-01.jpg"),
  "photo-1603191659812-ee978eeeef76": require("../../assets/images/catalog/shoes-brown-02.jpg"),
  "photo-1625357165350-bdbcb6d7d524": require("../../assets/images/catalog/shoes-brown-03.jpg"),
  "photo-1617114919297-3c8ddb01f599": require("../../assets/images/catalog/mens-jacket-tan.jpg"),
  "photo-1614252369475-531eba835eb1": require("../../assets/images/catalog/mens-jacket-leather-01.jpg"),
  "photo-1614252368727-99517bc90d7b": require("../../assets/images/catalog/mens-jacket-leather-02.jpg"),
  "photo-1632149877166-f75d49000351": require("../../assets/images/catalog/womens-coat-white.jpg"),
  "photo-1621959245005-1157d0c7508e": require("../../assets/images/catalog/womens-jacket-black.jpg"),
  "photo-1539533018447-63fcce2678e3": require("../../assets/images/catalog/womens-coat-editorial.jpg"),
};

export function getCustomerPhotoFallback(
  source: { uri: string },
): ImageSourcePropType | undefined {
  const match = Object.entries(remoteImageFallbacks).find(([photoId]) =>
    source.uri.includes(photoId),
  );
  return match?.[1];
}

export function getCustomerCategoryFallback(
  category: string,
): ImageSourcePropType | undefined {
  if (category.toLowerCase().includes("leather shoes")) {
    return CUSTOMER_CATEGORY_FALLBACKS["Men's Leather Shoes"];
  }
  if (category.toLowerCase().includes("men")) {
    return CUSTOMER_CATEGORY_FALLBACKS["Men's Jackets"];
  }
  if (category.toLowerCase().includes("women")) {
    return CUSTOMER_CATEGORY_FALLBACKS["Women's Jackets"];
  }
  return undefined;
}
