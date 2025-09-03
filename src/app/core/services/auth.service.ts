import { Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private _currentUserId: string | null = null;
  private _isGuest = false;
  constructor(private oauthService: OAuthService) {
    this.setFromClaims();
  }

  private setFromClaims(): void {
    const claims: any = this.oauthService.getIdentityClaims();
    if (claims) {
      this._currentUserId = claims['sub'] ?? null;
    }
  }

  getCurrentUserId(): string | null {
    return this._currentUserId;
  }

  getAccessToken(): string | null {
    return this.oauthService.getAccessToken() ?? null;
  }

  /** 🔑 Dùng khi joinAsTemporary thành công */
  setCurrentUserId(userId: string, isGuest = false): void {
    this._currentUserId = userId;
    this._isGuest = isGuest;
    localStorage.setItem('currentUserId', userId);
    localStorage.setItem('isGuest', JSON.stringify(isGuest));
  }

  /** clear khi logout */
  clearAuth(): void {
    this._currentUserId = null;
    localStorage.removeItem('currentUserId');
    this.oauthService.logOut();
  }

  isGuestUser(): boolean {
    return this._isGuest;
  }
}
