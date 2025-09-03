import { Component, OnInit } from '@angular/core';
import { FoodResponse } from '../../../../model/response/food-response';
import { FoodService } from '../../../../core/services/food.service';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { JoinTeamRequest } from '../../../../model/request/join-team-request';
import { AuthService } from '../../../../core/services/auth.service';
import { OrderManagementService } from '../../../../core/services/order-management.service';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent implements OnInit {
  foods: FoodResponse[] = [];
  loading = false;
  error?: string;

  sharedOrderId?: number;
  showJoinModal = false;
  firstName = '';
  lastName = '';
  constructor(
    private foodSvc: FoodService,
    private orderSvc: OrderService,
    private orderManagementSvc: OrderManagementService,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadFoods();

    const idParam = this.route.snapshot.paramMap.get('orderId');
    if (idParam) {
      this.sharedOrderId = +idParam;
      this.showJoinModal = true; // bật modal nhập tên
    }
  }

  loadFoods(): void {
    this.loading = true;
    this.foodSvc.getAllFoods().subscribe({
      next: (res) => {
        this.foods = res.data ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Không tải được danh sách món ăn';
        console.error(err);
        this.loading = false;
      },
    });
  }

  joinTeamOrder(): void {
    if (!this.sharedOrderId) return;
    const request: JoinTeamRequest = {
      firstName: this.firstName,
      lastName: this.lastName,
    };
    this.orderSvc.joinTeam(this.sharedOrderId, request).subscribe({
      next: (res) => {
        if (this.sharedOrderId) {
          this.authService.setCurrentUserId(res.data, true);
          this.orderManagementSvc.setCurrentSharedOrderId(this.sharedOrderId);
          this.orderManagementSvc.updateCurrentOrder().subscribe();
          this.showJoinModal = false;
          alert('Bạn đã tham gia đơn nhóm thành công!');
        }
      },
      error: (err) => {
        console.error(err);
        alert('Không thể tham gia đơn nhóm');
      },
    });
  }
}
