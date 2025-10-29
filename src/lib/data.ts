import type { Product, Sale, Category } from './types';
import { placeholderImages } from './placeholder-images';

const categories: Category[] = ['Electronics', 'Apparel', 'Groceries', 'Books', 'Home Goods'];
const productImage = placeholderImages[0];

export const products: Product[] = [
  { id: 'p1', name: 'Smart T-Shirt', category: 'Apparel', stock: 120, reorderThreshold: 50, price: 29.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p2', name: 'Wireless Headphones', category: 'Electronics', stock: 75, reorderThreshold: 30, price: 199.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p3', name: 'Organic Coffee Beans', category: 'Groceries', stock: 200, reorderThreshold: 100, price: 18.50, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p4', name: 'The Art of Programming', category: 'Books', stock: 45, reorderThreshold: 20, price: 45.00, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p5', name: 'Ceramic Plant Pot', category: 'Home Goods', stock: 80, reorderThreshold: 40, price: 24.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p6', name: 'LED Desk Lamp', category: 'Home Goods', stock: 60, reorderThreshold: 25, price: 39.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p7', name: 'Running Shoes', category: 'Apparel', stock: 90, reorderThreshold: 40, price: 120.00, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p8', name: '4K Monitor', category: 'Electronics', stock: 25, reorderThreshold: 15, price: 499.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p9', name: 'Gourmet Chocolate Bar', category: 'Groceries', stock: 15, reorderThreshold: 50, price: 5.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
  { id: 'p10', name: 'Sci-Fi Anthology', category: 'Books', stock: 8, reorderThreshold: 10, price: 19.99, imageUrl: productImage.imageUrl, imageHint: productImage.imageHint },
];

export const sales: Sale[] = [];
const today = new Date();
let saleId = 1;

for (let i = 90; i >= 0; i--) {
  const date = new Date(today);
  date.setDate(today.getDate() - i);
  const dateString = date.toISOString().split('T')[0];

  products.forEach(product => {
    // Simulate seasonality and trends
    const dayOfWeek = date.getDay();
    let demandFactor = 1;
    if (product.category === 'Apparel' && (dayOfWeek === 5 || dayOfWeek === 6)) demandFactor = 1.5; // Weekend spike for apparel
    if (product.category === 'Electronics' && i < 30) demandFactor = 1.8; // Recent trend for electronics
    if (product.category === 'Groceries') demandFactor = 1.2; // Consistent demand

    const quantity = Math.max(0, Math.floor((Math.random() * 10 + 2) * demandFactor - (product.price / 50)));
    if (quantity > 0) {
      sales.push({
        id: `s${saleId++}`,
        productId: product.id,
        date: dateString,
        quantity,
        total: parseFloat((quantity * product.price).toFixed(2)),
      });
    }
  });
}
