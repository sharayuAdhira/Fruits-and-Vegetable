
'use client';

import { useState, useEffect } from 'react';
import type { Order } from "@/lib/types";
import OrdersTable from "./OrdersTable";
import { onOrdersUpdate } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';

export default function OrdersClient() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onOrdersUpdate((fetchedOrders) => {
            setOrders(fetchedOrders);
            setLoading(false);
        });

        // Cleanup subscription on component unmount
        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Orders</h1>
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
                <h1 className="text-2xl font-bold">Orders</h1>
            </div>
            <OrdersTable orders={orders} />
        </>
    );
}
