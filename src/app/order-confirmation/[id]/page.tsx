import { getOrder } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const order = await getOrder(params.id);

  if (!order) {
    return (
      <div className="container my-8 text-center">
        <h1 className="text-2xl font-bold">Order Not Found</h1>
        <p className="text-muted-foreground">We couldn't find an order with that ID.</p>
        <Button asChild className="mt-4">
          <Link href="/">Go to Homepage</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container my-8 max-w-2xl mx-auto">
      <Card className="w-full">
        <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
              <CheckCircle className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline mt-4">Order Confirmed!</CardTitle>
            <CardDescription>
                Thank you, {order.customerName}! Your order has been placed successfully.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="text-sm text-muted-foreground grid grid-cols-2 gap-4">
                <div>
                    <h3 className="font-semibold text-foreground">Order ID</h3>
                    <p>{order.id}</p>
                </div>
                 <div>
                    <h3 className="font-semibold text-foreground">Order Date</h3>
                    <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-foreground">Delivery Address</h3>
                    <p>{order.deliveryAddress}</p>
                </div>
                 <div>
                    <h3 className="font-semibold text-foreground">Payment Method</h3>
                    <p>{order.paymentMethod}</p>
                </div>
            </div>

            <Separator />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Items Ordered</h3>
              <ul className="space-y-4">
                {order.items.map(item => (
                  <li key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Image 
                        src={item.imageUrl} 
                        alt={item.name} 
                        width={48} 
                        height={48}
                        className="rounded-md"
                        data-ai-hint={item.imageHint}
                      />
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                  </li>
                ))}
              </ul>
            </div>
            
            <Separator />

            <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
            </div>
        </CardContent>
        <CardFooter>
            <Button asChild className="w-full" variant="outline">
                <Link href="/">Continue Shopping</Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
