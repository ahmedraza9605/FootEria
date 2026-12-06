export type RecommendationCatalogItem = {
  id: number;
  title: string;
  category: string;
  price: number;
  description: string;
  rating: number;
};

export type RecommendationResult = {
  productId: number;
  reason: string;
};
