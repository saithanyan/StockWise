export type Product = {
  id: string;
  name: string;
  category: Category;
  stock: number;
  reorderThreshold: number;
  price: number;
  imageUrl: string;
  imageHint: string;
};

export type Sale = {
  id: string;
  productId: string;
  date: string;
  quantity: number;
  total: number;
};

export type Category = 'Electronics' | 'Apparel' | 'Groceries' | 'Books' | 'Home Goods';
