import type { Order } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface OrdersTableProps {
  orders: Order[];
}

export default function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead className="hidden sm:table-cell">Date</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <div className="font-medium">{order.customerName}</div>
              <div className="hidden text-sm text-muted-foreground md:inline">
                {order.contactNumber}
              </div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              {new Date(order.createdAt).toLocaleDateString()}
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <Badge 
                variant={order.status === 'Delivered' ? 'default' : 'secondary'}
                className={order.status === 'Delivered' ? 'bg-green-600' : ''}
              >
                {order.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">${order.total.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
