export type ProductApi = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

export type Product = {
  id: string;
  title: string;
  price: number;
  description: string;
  category: string;
  image: { uri: string };
  rating: number;
  ratingCount: number;
  sizes: string[];
  stock: number;
  featured: boolean;
};

export type ProductWriteInput = Pick<
  Product,
  | "title"
  | "price"
  | "description"
  | "category"
  | "image"
  | "sizes"
  | "stock"
  | "featured"
>;
