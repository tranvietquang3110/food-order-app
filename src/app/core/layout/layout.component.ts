import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrderManagementService } from '../services/order-management.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent implements OnInit {
  sharedOrderId?: number;
  constructor(
    private route: ActivatedRoute,
    public orderManagementService: OrderManagementService
  ) {}

  ngOnInit(): void {
    const orderIdParam =
      this.route.firstChild?.snapshot.paramMap.get('orderId');
    this.sharedOrderId = orderIdParam ? +orderIdParam : undefined;
  }
}
