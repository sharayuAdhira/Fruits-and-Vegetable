
import ProductList from '@/components/ProductList';

export default function HomePage() {
  return (
    <div className="container my-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline tracking-tight text-primary sm:text-5xl">
          Welcome to VerdantGrocer
        </h1>
        <p className="mt-4 text-lg leading-8 text-foreground/80">
          Freshness Delivered, From Our Farm to Your Table.
        </p>
      </div>
      <ProductList />
    </div>
  );
}
