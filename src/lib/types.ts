export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Fruit' | 'Vegetable';
  imageUrl: string;
  imageHint: string;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  contactNumber: string;
  deliveryAddress: string;
  paymentMethod: 'Credit Card' | 'PayPal' | 'Cash on Delivery';
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  createdAt: number;
  userId?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
}
