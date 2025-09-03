import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { OrderService } from './order.service';
import { OrderResponse } from '../../model/response/order-response';
import { AuthService } from './auth.service';

interface ApiResponse<T> {
  statusCode?: number;
  message?: string;
  data?: T | null;
}

@Injectable({ providedIn: 'root' })
export class OrderManagementService {
  private _myOrder?: OrderResponse;
  private _sharedOrderId?: number | null;
  private panelOpenSubject = new BehaviorSubject<boolean>(false);
  panelOpen$ = this.panelOpenSubject.asObservable();
  openPanel() {
    this.panelOpenSubject.next(true);
  }
  closePanel() {
    this.panelOpenSubject.next(false);
  }
  // Luồng trạng thái order hiện tại cho UI
  private readonly currentOrderSubject =
    new BehaviorSubject<OrderResponse | null>(null);
  readonly currentOrder$ = this.currentOrderSubject.asObservable();

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {}

  /** Getter/Setter cho sharedOrderId */
  getCurrentSharedOrderId() {
    return this._sharedOrderId ?? null;
  }
  setCurrentSharedOrderId(id: number | null) {
    this._sharedOrderId = id;
  }

  /** Trả về my order hiện tại (từ bộ nhớ trong service) */
  get currentOrderSnapshot(): OrderResponse | null {
    return this._myOrder ?? null;
  }

  /**
   * Cập nhật current order theo rule:
   * - Nếu có sharedOrderId => getById(sharedOrderId)
   * - Nếu không => getLatest(); nếu latest null => createOrder()
   * Hàm trả về Observable<OrderResponse> (1 phát rồi complete) và sẽ cập nhật currentOrder$.
   */
  updateCurrentOrder(): Observable<OrderResponse> {
    const sharedId = this._sharedOrderId;
    console.log('Updating current order, sharedId=', sharedId);
    if (sharedId != null) {
      return this.getById$(sharedId).pipe(
        tap((order) => this.cacheAndEmit(order))
      );
    }

    // Không có sharedId: lấy latest, nếu null thì create
    return this.fetchLatestOrCreate$().pipe(
      tap((order) => this.cacheAndEmit(order))
    );
  }

  /**
   * (Giữ cho backward-compat) — đừng subscribe bên trong service rồi return void.
   * Hãy để component subscribe. Hàm này trả về Observable<OrderResponse | null>.
   */
  getMyOrder(): Observable<OrderResponse | null> {
    return this.orderService.getLatestOrder().pipe(
      map((resp: ApiResponse<OrderResponse>) => resp.data ?? null),
      tap((order) => {
        if (order) this.cacheAndEmit(order);
      })
    );
  }

  /** Helper: lấy theo ID, convert ApiResponse -> OrderResponse */
  private getById$(orderId: number): Observable<OrderResponse> {
    return this.orderService.getOrderById(orderId).pipe(
      map((resp: ApiResponse<OrderResponse>) => {
        if (!resp.data) throw new Error('ORDER_NOT_FOUND');
        return resp.data;
      })
    );
  }

  /** Helper: lấy latest, nếu null thì create mới */
  private fetchLatestOrCreate$(): Observable<OrderResponse> {
    const ownerId = this.authService.getCurrentUserId();
    if (!ownerId) {
      return of(null as any);
    }
    return this.orderService.getLatestOrder().pipe(
      switchMap((resp: ApiResponse<OrderResponse>) => {
        if (resp.data) {
          return of(resp.data);
        }
        // latest = null -> create

        return this.orderService
          .createOrder({
            ownerId,
            addressId: null,
            isTeamOrder: false, // tạo đơn nhóm ngay
            deliveryInstruction: '',
            deliveryType: 'PICKUP',
            status: 'NOT_CHECKED_OUT',
            foodQuantity: {},
          })
          .pipe(
            map((createResp: ApiResponse<OrderResponse>) => {
              if (!createResp.data) throw new Error('CREATE_ORDER_FAILED');
              return createResp.data;
            })
          );
      }),
      catchError((err) => {
        // Bạn có thể log/transform lỗi ở đây
        throw err;
      })
    );
  }

  /** Lưu cache + phát ra stream cho UI */
  private cacheAndEmit(order: OrderResponse) {
    this._myOrder = order;
    this.currentOrderSubject.next(order);
  }
}
