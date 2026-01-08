'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Trash2, Frown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function CartView() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <Card className="w-full text-center py-12">
          <CardContent className="flex flex-col items-center gap-4">
              <Frown className="w-16 h-16 text-muted-foreground" />
              <h2 className="text-2xl font-semibold">Your cart is empty</h2>
              <p className="text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
              <Button asChild className="mt-4">
                  <Link href="/">Start Shopping</Link>
              </Button>
          </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle>Cart Items ({totalItems})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flow-root">
            <ul role="list" className="-my-6 divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex py-6">
                  <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-border">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={96}
                      height={96}
                      className="h-full w-full object-cover object-center"
                      data-ai-hint={item.imageHint}
                    />
                  </div>
                  <div className="ml-4 flex flex-1 flex-col">
                    <div>
                      <div className="flex justify-between text-base font-medium text-foreground">
                        <h3>
                          <Link href="#">{item.name}</Link>
                        </h3>
                        <p className="ml-4 font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="font-normal">{item.category}</Badge>
                        <span>&middot;</span>
                        <p>${item.price.toFixed(2)} each</p>
                      </div>
                    </div>
                    <div className="flex flex-1 items-end justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <label htmlFor={`quantity-${item.id}`} className="font-medium">Quantity</label>
                        <Input
                          id={`quantity-${item.id}`}
                          type="number"
                          min="1"
                          max={item.stock}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value, 10))}
                          className="h-9 w-20"
                        />
                      </div>
                      <div className="flex">
                        <Button variant="ghost" type="button" onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
       </Card>

      <Card>
        <CardHeader>
            <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className="font-medium">Free</span>
          </div>
          <Separator />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </CardContent>
        <CardFooter>
            <Button asChild size="lg" className="w-full">
                <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
