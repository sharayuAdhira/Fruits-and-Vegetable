'use client';

import { useEffect } from 'react';
import { useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { placeOrder } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useUser } from '@/firebase';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Place Order
    </Button>
  );
}

const orderSchema = z.object({
  customerName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  contactNumber: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  deliveryAddress: z.string().min(10, { message: 'Please enter a valid address.' }),
  paymentMethod: z.enum(['Credit Card', 'PayPal', 'Cash on Delivery']),
});

type OrderFormData = z.infer<typeof orderSchema>;

const initialState: {
    message?: string | null;
    errors?: Record<string, string[]>;
    success: boolean;
    orderId?: string | null;
} = {
  success: false,
};

export default function CheckoutForm() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useUser();
  const [state, formAction] = useActionState(placeOrder, initialState);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: '',
      contactNumber: '',
      deliveryAddress: '',
      paymentMethod: 'Credit Card',
    },
  });

  useEffect(() => {
    if (user?.displayName) {
      form.setValue('customerName', user.displayName);
    }
  }, [user, form]);
  
  useEffect(() => {
    if (state.success && state.orderId) {
      toast({ title: "Order Placed!", description: "Thank you for your purchase. You will now be redirected." });
      clearCart();
      router.push(`/order-confirmation/${state.orderId}`);
    } else if (state.success === false && state.message) {
      toast({ title: 'Error', description: state.message, variant: 'destructive' });
    }
     if (state.success === false && state.errors) {
        Object.keys(state.errors).forEach((key) => {
            const field = key as keyof OrderFormData;
            const message = state.errors?.[field]?.[0];
            if (message) {
                form.setError(field, { type: 'server', message });
            }
        });
    }
  }, [state, clearCart, router, toast, form]);


  if (items.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Empty Cart</CardTitle>
                <CardDescription>You must have items in your cart to check out.</CardDescription>
            </CardHeader>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Checkout</CardTitle>
        <CardDescription>Please fill in your details to complete the order.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            action={formAction}
            className="space-y-6"
          >
            <input type="hidden" name="items" value={JSON.stringify(items)} />
            <input type="hidden" name="total" value={totalPrice} />
             {user && <input type="hidden" name="userId" value={user.uid} />}
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contactNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="123-456-7890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deliveryAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery Address</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Green St, Foodville" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} name={field.name}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a payment method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                      <SelectItem value="PayPal">PayPal</SelectItem>
                      <SelectItem value="Cash on Delivery">Cash on Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <SubmitButton />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
