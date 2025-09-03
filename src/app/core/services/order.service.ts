import { Injectable, NgZone } from '@angular/core';
import { environment } from '../../../environments/environment';
import { OrderCreationRequest } from '../../model/request/order-creation-request';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../model/response/api-response';
import { HttpClient, HttpParams } from '@angular/common/http';
import { OrderResponse } from '../../model/response/order-response';
import { UpdateFoodQuantityRequest } from '../../model/request/update-food-quantity-request';
import { JoinTeamRequest } from '../../model/request/join-team-request';
import { UserResponse } from '../../model/response/user-response';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private base = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient, private zone: NgZone) {}

  createOrder(
    req: OrderCreationRequest
  ): Observable<ApiResponse<OrderResponse>> {
    return this.http.post<ApiResponse<OrderResponse>>(`${this.base}`, req);
  }

  getOrderById(orderId: number): Observable<ApiResponse<OrderResponse>> {
    return this.http.get<ApiResponse<OrderResponse>>(`${this.base}/${orderId}`);
  }

  getLatestOrder(): Observable<ApiResponse<OrderResponse>> {
    return this.http.get<ApiResponse<OrderResponse>>(`${this.base}/latest`);
  }

  updateFoodQuantity(
    req: UpdateFoodQuantityRequest
  ): Observable<ApiResponse<OrderResponse>> {
    return this.http.patch<ApiResponse<OrderResponse>>(
      `${this.base}/items/quantity`,
      req
    );
  }

  updateFoodQuantityTeam(
    req: UpdateFoodQuantityRequest,
    userId: string
  ): Observable<ApiResponse<OrderResponse>> {
    return this.http.patch<ApiResponse<OrderResponse>>(
      `${this.base}/team/items/quantity?userId=${encodeURIComponent(userId)}`,
      req
    );
  }

  enableTeam(orderId: number) {
    return this.http.post<ApiResponse<void>>(
      `${this.base}/${orderId}/team/enable`,
      {}
    );
  }

  joinTeam(orderId: number, body: JoinTeamRequest) {
    return this.http.post<ApiResponse<string>>(
      `${this.base}/${orderId}/team/join`,
      body
    );
  }

  openTeamSseViaGet(orderId: number) {
    const url = `${this.base}/${orderId}/team/sse`;
    return this.createEventSource$(url);
  }

  lockOrder(orderId: number, userId: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(
      `${this.base}/${orderId}/lock`,
      null
    );
  }

  unlockOrder(orderId: number, userId: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(
      `${this.base}/${orderId}/unlock`,
      null
    );
  }

  disableTeam(orderId: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(
      `${this.base}/${orderId}/team/disable`,
      {}
    );
  }

  private createEventSource$(
    url: string
  ): Observable<{ event: string; data: OrderResponse | null }> {
    return new Observable((subscriber) => {
      const es = new EventSource(url, { withCredentials: false });

      es.onmessage = (ev: MessageEvent) => {
        subscriber.next({
          event: 'message',
          data: this.tryParse<OrderResponse>(ev.data),
        });
      };

      es.addEventListener('SNAPSHOT', (ev: MessageEvent) => {
        subscriber.next({
          event: 'SNAPSHOT',
          data: this.tryParse<OrderResponse>(ev.data),
        });
      });

      es.addEventListener('LOCK-ORDER', (ev: MessageEvent) => {
        subscriber.next({
          event: 'LOCK-ORDER',
          data: this.tryParse<OrderResponse>((ev as MessageEvent).data),
        });
      });

      es.addEventListener('UNLOCK-ORDER', (ev: MessageEvent) => {
        subscriber.next({
          event: 'UNLOCK-ORDER',
          data: this.tryParse<OrderResponse>((ev as MessageEvent).data),
        });
      });

      es.addEventListener('DISABLE-ORDER-TEAM', (ev: MessageEvent) => {
        subscriber.next({
          event: 'DISABLE-ORDER-TEAM',
          data: this.tryParse<OrderResponse>((ev as MessageEvent).data),
        });
      });

      es.onerror = (err) => {
        subscriber.error(err);
        es.close();
      };

      return () => es.close();
    });
  }

  private tryParse<T>(text: string): T | null {
    try {
      return JSON.parse(text) as T;
    } catch {
      return null;
    }
  }
}
