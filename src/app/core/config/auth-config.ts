import { AuthConfig } from 'angular-oauth2-oidc';

export const authConfig: AuthConfig = {
  issuer: 'http://54.169.65.58:8081/realms/food-order', // Realm URL
  redirectUri: window.location.origin, // http://localhost:4200
  clientId: 'food-order-frontend',
  responseType: 'code', // Authorization Code Flow
  scope: 'openid profile email', // thông tin muốn lấy
  showDebugInformation: true,
  strictDiscoveryDocumentValidation: false,
  requireHttps: false,
};
