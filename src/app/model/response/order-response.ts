import { DeliveryType } from '../enum/delivery-type';
import { OrderStatus } from '../enum/order-status';
import { OrderItemResponse } from './order-item-response';

export interface OrderResponse {
  orderId: number;
  ownerId: string;
  addressId: number | null;
  orderLocked: boolean;
  teamOrder: boolean;
  streetAddress: string;
  deliveryTime: string;
  deliveryInstruction: string;
  deliveryType: DeliveryType;
  status: OrderStatus;
  orderItemList: OrderItemResponse[];
}
