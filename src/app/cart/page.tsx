import CartView from '@/components/cart/CartView';
import SuggestedItems from '@/components/cart/SuggestedItems';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { ShoppingCart } from 'lucide-react';

export default function CartPage() {
  return (
    <div className="container my-8">
      <Breadcrumb className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Shop</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Cart</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-4 mb-8">
        <ShoppingCart className="h-8 w-8 text-primary" />
        <h1 className="text-4xl font-bold font-headline">Your Shopping Cart</h1>
      </div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
            <CartView />
        </div>
        <div className="space-y-8">
            <SuggestedItems />
        </div>
      </div>
    </div>
  );
}
