import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderManagementComponent } from './order-management.component';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { OrderManagementService } from '../../core/services/order-management.service';

@NgModule({
  declarations: [OrderManagementComponent],
  imports: [CommonModule, FormsModule],
  exports: [OrderManagementComponent],
})
export class OrderManagementModule {}
