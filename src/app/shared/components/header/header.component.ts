import { Component, EventEmitter, Output } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { AuthService } from '../../../core/services/auth.service';
import { OrderManagementComponent } from '../../../features/order-management/order-management.component';
import { OrderManagementService } from '../../../core/services/order-management.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  logout() {
    this.oauthService.logOut(); // sẽ redirect về Keycloak logout
  }
  login() {
    this.oauthService.initLoginFlow();
  }
  onOpenOrderClick() {
    this.orderManagementService.openPanel();
  }
  constructor(
    private oauthService: OAuthService,
    private orderManagementService: OrderManagementService
  ) {}
}
