'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addOrder, addProduct, updateProduct, deleteProduct as dbDeleteProduct, getProduct } from '@/lib/data';
import type { Product } from '@/lib/types';
import { suggestCartItems as suggestCartItemsFlow } from '@/ai/flows/suggested-cart-items';

const orderSchema = z.object({
  customerName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  contactNumber: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  deliveryAddress: z.string().min(10, { message: 'Please enter a valid address.' }),
  paymentMethod: z.enum(['Credit Card', 'PayPal', 'Cash on Delivery']),
  userId: z.string().optional(),
});

export async function placeOrder(prevState: any, formData: FormData) {
  const validatedFields = orderSchema.safeParse({
    customerName: formData.get('customerName'),
    contactNumber: formData.get('contactNumber'),
    deliveryAddress: formData.get('deliveryAddress'),
    paymentMethod: formData.get('paymentMethod'),
    userId: formData.get('userId'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      success: false,
    };
  }
  
  const items = JSON.parse(formData.get('items') as string);
  const total = parseFloat(formData.get('total') as string);

  if (!items || items.length === 0) {
    return { message: "Your cart is empty.", success: false };
  }

  try {
    const newOrder = await addOrder({ ...validatedFields.data, items, total });
    revalidatePath('/admin/orders');
    revalidatePath('/');
    return { success: true, orderId: newOrder.id };
  } catch (error) {
    console.error("Order placement failed: ", error);
    if (error instanceof Error) {
      return { message: error.message, success: false };
    }
    return { message: 'Failed to place order.', success: false };
  }
}

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: 'Product name must be at least 3 characters.' }),
  price: z.coerce.number().min(0.01, { message: 'Price must be greater than 0.' }),
  category: z.enum(['Fruit', 'Vegetable']),
  stock: z.coerce.number().int().min(0, { message: 'Stock cannot be negative.' }),
  imageUrl: z.string().url({ message: 'Please enter a valid URL.' }),
  imageHint: z.string().optional(),
});

export async function saveProduct(prevState: any, formData: FormData) {
  const id = formData.get('id') as string | null;
  
  const validatedFields = productSchema.safeParse({
    id: id || undefined,
    name: formData.get('name'),
    price: formData.get('price'),
    category: formData.get('category'),
    stock: formData.get('stock'),
    imageUrl: formData.get('imageUrl'),
    imageHint: formData.get('imageHint'),
  });
  
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      success: false,
    };
  }

  const { id: productId, ...productData } = validatedFields.data;

  try {
    let savedProduct: Product | null | undefined;
    if (productId) {
      savedProduct = await updateProduct(productId, productData);
    } else {
      const productPayload = {
          ...productData,
          imageUrl: productData.imageUrl || 'https://picsum.photos/seed/new/600/400',
          imageHint: productData.imageHint || 'new product'
      };
      savedProduct = await addProduct(productPayload as Omit<Product, 'id'>);
    }

    if (!savedProduct) {
        return { message: 'Failed to save product.', success: false };
    }

    revalidatePath('/admin/products');
    revalidatePath('/');
    
    return { success: true, product: savedProduct };
  } catch (error) {
    console.error(error);
    return { message: 'Failed to save product.', success: false };
  }
}

export async function deleteProduct(productId: string) {
    try {
        await dbDeleteProduct(productId);
        revalidatePath('/admin/products');
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        return { message: 'Failed to delete product.' };
    }
}

export async function suggestCartItems(cartItems: string[]) {
  try {
    if (cartItems.length === 0) return { suggestedItems: [] };
    const result = await suggestCartItemsFlow({ cartItems });
    return result;
  } catch (error) {
    console.error("Error suggesting cart items:", error);
    return { suggestedItems: [] };
  }
}
