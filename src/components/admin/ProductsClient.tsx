'use client';

import { useState, useEffect } from 'react';
import type { Product } from '@/lib/types';
import ProductsTable from './ProductsTable';
import ProductForm from './ProductForm';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { deleteProduct } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { getProducts } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';

export default function ProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const fetchedProducts = await getProducts();
        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const openDeleteDialog = (productId: string) => {
    setProductToDelete(productId);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (productToDelete) {
      const result = await deleteProduct(productToDelete);
      if (result.success) {
        toast({ title: 'Success', description: 'Product deleted successfully.' });
        // The `revalidatePath` in the server action will trigger a re-fetch of products.
        // We re-fetch here to ensure the UI is updated immediately.
        const updatedProducts = await getProducts();
        setProducts(updatedProducts);
      } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive' });
      }
      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const openForm = (product: Product | null = null) => {
    setProductToEdit(product);
    setIsFormOpen(true);
  }

  const handleFormSuccess = async (savedProduct: Product) => {
    // The `revalidatePath` in the server action will trigger a re-fetch,
    // but we can also refetch here to ensure immediate UI consistency.
    const updatedProducts = await getProducts();
    setProducts(updatedProducts);
    setIsFormOpen(false);
    setProductToEdit(null);
  };
  
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-10 w-28" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={() => openForm()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <ProductsTable products={products} onEdit={openForm} onDelete={openDeleteDialog} />
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the product.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
          if (!isOpen) {
            setProductToEdit(null);
          }
          setIsFormOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{productToEdit ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          <ProductForm 
            product={productToEdit} 
            onSuccess={handleFormSuccess}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
