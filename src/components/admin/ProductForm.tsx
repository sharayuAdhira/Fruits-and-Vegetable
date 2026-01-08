'use client';

import { useEffect } from 'react';
import { useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFormStatus } from 'react-dom';
import { saveProduct } from '@/app/actions';
import type { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface ProductFormProps {
  product?: Product | null;
  onSuccess: (product: Product) => void;
}

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {isEditing ? 'Save Changes' : 'Create Product'}
    </Button>
  );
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

type ProductFormData = z.infer<typeof productSchema>;

const initialState: {
    message?: string | null;
    errors?: Record<string, string[]>;
    success: boolean;
    product?: Product | null;
} = {
  success: false,
};

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const [state, formAction] = useActionState(saveProduct, initialState);
  const { toast } = useToast();
  
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      id: product?.id || undefined,
      name: product?.name || '',
      price: product?.price || 0,
      category: product?.category || 'Fruit',
      stock: product?.stock || 0,
      imageUrl: product?.imageUrl || '',
      imageHint: product?.imageHint || '',
    },
  });
  
  useEffect(() => {
    if (state.success && state.product) {
      toast({ title: "Success!", description: `Product ${product ? 'updated' : 'created'}.` });
      onSuccess(state.product);
    } else if (state.message) {
      toast({ title: 'Error', description: state.message, variant: 'destructive' });
    }
     if (state.errors) {
        Object.keys(state.errors).forEach((key) => {
            const field = key as keyof ProductFormData;
            const message = state.errors?.[field]?.[0];
            if (message) {
                form.setError(field, { type: 'server', message });
            }
        });
    }
  }, [state, product, onSuccess, toast, form]);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        {product && <input type="hidden" name="id" value={product.id} />}
        
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Organic Apples" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stock</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} name={field.name}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Fruit">Fruit</SelectItem>
                  <SelectItem value="Vegetable">Vegetable</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Image URL</FormLabel>
                <FormControl>
                <Input placeholder="https://picsum.photos/seed/1/600/400" {...field} />
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />

        <FormField
            control={form.control}
            name="imageHint"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Image Hint</FormLabel>
                <FormControl>
                <Input placeholder="e.g. green apple" {...field} />
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />

        <SubmitButton isEditing={!!product} />
      </form>
    </Form>
  );
}
