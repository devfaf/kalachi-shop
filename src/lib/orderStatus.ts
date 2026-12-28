export const ORDER_STATUSES = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "در انتظار پرداخت",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
};

export const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatusValue,
  OrderStatusValue[]
> = {
  PENDING: ["CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const ORDER_STATUS_ACTION_LABELS: Partial<
  Record<OrderStatusValue, string>
> = {
  SHIPPED: "ثبت ارسال",
  DELIVERED: "ثبت تحویل",
  CANCELLED: "لغو سفارش",
};
