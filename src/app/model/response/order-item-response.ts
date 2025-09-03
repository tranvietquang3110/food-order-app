import { FoodResponse } from './food-response';
import { UserResponse } from './user-response';

export interface OrderItemResponse {
  user: UserResponse;
  food: FoodResponse;
  quantity: number;
  price: number;
  note: string;
}
