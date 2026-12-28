import type { OrderStatusValue } from "@/lib/orderStatus";

export type AdminOrderItem = {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    persianName: string;
    slug: string;
    images: {
      url: string;
    }[];
  };
};

export type AdminOrder = {
  id: string;
  total: number;
  status: OrderStatusValue;
  paymentRefId: string | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  items: AdminOrderItem[];
};

export type OrderCounts = Record<OrderStatusValue, number>;

export type OrderStatusFilter = "all" | OrderStatusValue;
