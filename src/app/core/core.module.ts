import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutComponent } from './layout/layout.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { OrderManagementModule } from '../features/order-management/order-management.module';

@NgModule({
  declarations: [LayoutComponent],
  imports: [CommonModule, RouterModule, SharedModule, OrderManagementModule],
})
export class CoreModule {}
