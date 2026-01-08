
import { db, auth } from './firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import type { Product, Order, CartItem } from './types';
import { placeholderImages as seedData } from './placeholder-images.json';

const productsCollection = collection(db, 'products');
const ordersCollection = collection(db, 'orders');

// --- Seeding Function ---
async function seedDatabase() {
  try {
    console.log('Checking if database needs seeding...');
    const productsSnapshot = await getDocs(productsCollection);
    if (!productsSnapshot.empty) {
        console.log('Products collection already exists, skipping seed.');
        return;
    }

    console.log('Seeding database...');
    const batch = writeBatch(db);
    seedData.forEach((product) => {
        const docRef = doc(productsCollection, product.id);
        const productData = {
            name: product.description,
            price: parseFloat(((Math.random() * 4.5) + 1.0).toFixed(2)),
            category: Math.random() > 0.5 ? 'Fruit' : 'Vegetable',
            imageUrl: product.imageUrl,
            imageHint: product.imageHint,
            stock: Math.floor(Math.random() * 100) + 10,
        };
        batch.set(docRef, productData);
    });
    await batch.commit();
    console.log('Database seeded successfully!');
  } catch(e) {
    console.error("Error seeding database: ", e);
  }
}


// --- Product Functions ---
export async function getProducts(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(query(productsCollection, orderBy('name')));
    if (snapshot.empty) {
      await seedDatabase();
      const newSnapshot = await getDocs(query(productsCollection, orderBy('name')));
      return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  } catch (error) {
    console.error("Error getting products: ", error);
    // Gracefully fallback to seed data if firestore fails
    return seedData.map(p => ({
        id: p.id,
        name: p.description,
        price: 5,
        category: 'Fruit',
        imageUrl: p.imageUrl,
        imageHint: p.imageHint,
        stock: 20
    }))
  }
}

export async function getProduct(id: string): Promise<Product | undefined> {
  try {
    const docRef = doc(db, 'products', id);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() } as Product;
    }
    return undefined;
  } catch (error) {
    console.error(`Error getting product with id ${id}: `, error);
    return undefined;
  }
}

export async function addProduct(product: Omit<Product, 'id'>): Promise<Product> {
  const docRef = await addDoc(productsCollection, product);
  return { id: docRef.id, ...product };
}

export async function updateProduct(id: string, updates: Partial<Omit<Product, 'id'>>): Promise<Product | null> {
  const docRef = doc(db, 'products', id);
  await updateDoc(docRef, updates);
  const updatedDoc = await getProduct(id);
  return updatedDoc ?? null;
}

export async function deleteProduct(id: string): Promise<boolean> {
    try {
        const docRef = doc(db, 'products', id);
        await deleteDoc(docRef);
        return true;
    } catch (error) {
        console.error("Error deleting product: ", error);
        return false;
    }
}

// --- Order Functions ---
export async function getOrders(): Promise<Order[]> {
  try {
    const q = query(ordersCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = (data.createdAt as Timestamp)?.toMillis() || Date.now();
        return { id: doc.id, ...data, createdAt } as Order;
    });
  } catch(error) {
    console.error("Error getting orders: ", error);
    return [];
  }
}

export function onOrdersUpdate(callback: (orders: Order[]) => void): () => void {
  const q = query(ordersCollection, orderBy('createdAt', 'desc'));
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = (data.createdAt as Timestamp)?.toMillis() || Date.now();
      return { id: doc.id, ...data, createdAt } as Order;
    });
    callback(orders);
  }, (error) => {
    console.error("Error listening to orders collection:", error);
    callback([]);
  });

  return unsubscribe;
}

export async function getOrder(id: string): Promise<Order | undefined> {
  try {
    const docRef = doc(db, 'orders', id);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
        const data = snapshot.data();
        const createdAt = (data.createdAt as Timestamp)?.toMillis() || Date.now();
        return { id: doc.id, ...data, createdAt } as Order;
    }
    return undefined;
  } catch (error) {
    console.error(`Error getting order with id ${id}: `, error);
    return undefined;
  }
}

export async function addOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> {
    const newOrderPayload = {
      ...orderData,
      createdAt: serverTimestamp(),
      status: 'Pending' as const,
    };
    
    try {
        const newOrderRef = await addDoc(ordersCollection, newOrderPayload);

        // After a successful order, clear the user's cart
        if (orderData.userId) {
            const cartRef = doc(db, 'carts', orderData.userId);
            await setDoc(cartRef, { items: [] }, { merge: true });
        }
        
        return {
            ...orderData,
            id: newOrderRef.id,
            createdAt: Date.now(),
            status: 'Pending' as const,
        };

    } catch (e: any) {
        console.error("Order creation failed: ", e);
        throw new Error(typeof e === 'string' ? e : "Failed to place order due to a database error.");
    }
}


// --- Cart Functions ---

export async function getCart(userId: string): Promise<CartItem[]> {
  const cartRef = doc(db, 'carts', userId);
  try {
    const cartSnap = await getDoc(cartRef);
    if (cartSnap.exists()) {
      return cartSnap.data().items || [];
    }
    return [];
  } catch (error) {
    console.error('Error getting cart:', error);
    return [];
  }
}

export async function updateCart(userId: string, items: CartItem[]) {
  const cartRef = doc(db, 'carts', userId);
  await setDoc(cartRef, { items }, { merge: true }).catch((error) => {
    console.error('Error updating cart:', error);
    // Not re-throwing error to avoid unhandled promise rejections on client
  });
}
