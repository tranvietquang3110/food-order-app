import { Component, Input } from '@angular/core';
import { FoodResponse } from '../../../model/response/food-response';
import { OrderService } from '../../../core/services/order.service';
import { OrderManagementService } from '../../../core/services/order-management.service';
import { OrderCreationRequest } from '../../../model/request/order-creation-request';
import { UpdateFoodQuantityRequest } from '../../../model/request/update-food-quantity-request';
import { map, switchMap, take, throwError } from 'rxjs';
import { DeliveryType } from '../../../model/enum/delivery-type';
import { OrderStatus } from '../../../model/enum/order-status';
import { AuthService } from '../../../core/services/auth.service';
import { OrderResponse } from '../../../model/response/order-response';

@Component({
  selector: 'app-food-card',
  templateUrl: './food-card.component.html',
  styleUrl: './food-card.component.scss',
})
export class FoodCardComponent {
  @Input() food!: FoodResponse;

  constructor(
    private orderService: OrderService,
    private orderManagementService: OrderManagementService,
    private authService: AuthService
  ) {}
  public addToCart(openAfter = false): void {
    const ownerId = this.authService.getCurrentUserId();
    if (!ownerId) {
      alert('Vui lòng đăng nhập hoặc tham gia đơn nhóm để thêm món ăn');
      return;
    }
    const order: OrderResponse | null =
      this.orderManagementService.currentOrderSnapshot;
    if (!order) return;
    const body: UpdateFoodQuantityRequest = {
      orderId: order.orderId,
      foodId: this.food.foodId,
      delta: 1,
    };
    this.orderService
      .updateFoodQuantityTeam(body, this.authService.getCurrentUserId()!)
      .subscribe({
        next: () => {
          this.orderManagementService.updateCurrentOrder().subscribe();
          alert('Đã thêm vào giỏ hàng nhóm');
          if (openAfter) {
            this.orderManagementService.openPanel();
          }
        },
        error: (err) => console.error(err),
      });
  }
  public buyNow(): void {
    this.addToCart(true);
  }
}
