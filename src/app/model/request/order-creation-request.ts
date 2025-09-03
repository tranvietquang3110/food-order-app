import { DeliveryType } from '../enum/delivery-type';
import { OrderStatus } from '../enum/order-status';

export interface OrderCreationRequest {
  ownerId: string;
  addressId: number | null;
  isTeamOrder: boolean;
  deliveryInstruction: string;
  deliveryType: keyof typeof DeliveryType | string; // backend nhận String
  status: keyof typeof OrderStatus | string; // backend nhận String
  foodQuantity: Record<number, number>; // Map<Integer, Integer>
}
