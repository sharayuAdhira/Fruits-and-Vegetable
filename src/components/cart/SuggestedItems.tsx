'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/hooks/use-cart';
import { suggestCartItems } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Loader2 } from 'lucide-react';
import { getProducts } from '@/lib/data';
import type { Product } from '@/lib/types';

export default function SuggestedItems() {
  const { items: cartItems, addItem } = useCart();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const products = await getProducts();
      setAllProducts(products);
    }
    fetchProducts();
  }, []);

  const handleGetSuggestions = async () => {
    setLoading(true);
    const itemNames = cartItems.map((item) => item.name);
    const result = await suggestCartItems(itemNames);
    setSuggestions(result.suggestedItems);
    setLoading(false);
  };

  const suggestedProducts = suggestions
    .map(name => allProducts.find(p => p.name.toLowerCase() === name.toLowerCase()))
    .filter((p): p is Product => p !== undefined);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <Lightbulb className="h-5 w-5 text-accent-foreground" />
        <CardTitle>Need anything else?</CardTitle>
      </CardHeader>
      <CardContent>
        {cartItems.length > 0 && (
          <Button onClick={handleGetSuggestions} disabled={loading} className="w-full mb-4">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Get AI Suggestions
          </Button>
        )}
        {loading && <p className="text-center text-sm text-muted-foreground">Thinking...</p>}
        {suggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold">You might also like:</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {suggestedProducts.map((product) => (
                <li key={product.id} className="flex justify-between items-center">
                  <span>{product.name}</span>
                  <Button variant="ghost" size="sm" onClick={() => addItem(product)}>Add</Button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {suggestions.length === 0 && !loading && (
          <p className="text-center text-sm text-muted-foreground">
            {cartItems.length > 0 ? 'Click the button for personalized suggestions!' : 'Add items to your cart to get AI suggestions.'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
