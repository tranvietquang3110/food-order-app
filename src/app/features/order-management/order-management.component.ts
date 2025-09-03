import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { OrderManagementService } from '../../core/services/order-management.service';
import { OrderService } from '../../core/services/order.service';
import { OrderResponse } from '../../model/response/order-response';
import { UpdateFoodQuantityRequest } from '../../model/request/update-food-quantity-request';
import { OrderCreationRequest } from '../../model/request/order-creation-request';
import { AuthService } from '../../core/services/auth.service';
import {
  delay,
  map,
  of,
  retryWhen,
  Subject,
  Subscription,
  switchMap,
  take,
  takeUntil,
  tap,
} from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { OrderItemResponse } from '../../model/response/order-item-response';

@Component({
  selector: 'app-order-management',
  templateUrl: './order-management.component.html',
  styleUrl: './order-management.component.scss',
})
export class OrderManagementComponent implements OnInit, OnDestroy {
  constructor(
    private orderManagementService: OrderManagementService,
    private orderService: OrderService,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}
  @Input() isOpen = false;
  @Input() sharedOrderId!: number;
  @Output() close = new EventEmitter<void>();
  order: OrderResponse | null = null;
  shareLink: string | null = null;
  copied = false;
  showSharePanel = false;
  currentOrderSub?: Subscription;
  private destroyed$ = new Subject<void>();
  private sseSub?: Subscription;

  updateQuantity(id: number, newQuantity: number, userId: string) {
    if (this.order == null) return;
    const UpdateFoodQuantityRequest: UpdateFoodQuantityRequest = {
      orderId: this.order.orderId,
      foodId: id,
      delta: newQuantity,
    };
    this.orderService
      .updateFoodQuantityTeam(UpdateFoodQuantityRequest, userId)
      .subscribe({
        next: (res) => {
          this.orderManagementService.updateCurrentOrder().subscribe();
        },
      });
  }
  removeFromCart(id: number, userId: string) {
    if (this.order == null) return;
    const UpdateFoodQuantityRequest: UpdateFoodQuantityRequest = {
      orderId: this.order.orderId,
      foodId: id,
      delta: -1000,
    };
    this.orderService
      .updateFoodQuantityTeam(UpdateFoodQuantityRequest, userId)
      .subscribe({
        next: (res) => {
          this.orderManagementService.updateCurrentOrder().subscribe();
        },
      });
  }
  ngOnInit(): void {
    this.currentOrderSub = this.orderManagementService.currentOrder$.subscribe({
      next: (order) => {
        this.order = order;
        if (this.order?.teamOrder) {
          this.shareLink = this.buildShareLink(this.order.orderId);
          this.showSharePanel = true;
          this.copied = false;
          this.connectSse(this.order.orderId);
        } else {
          this.disconnectSse();
        }
        this.orderManagementService.currentOrder$.subscribe((order) => {
          this.order = order;
        });
      },
    });
    this.orderManagementService.updateCurrentOrder().subscribe();
  }

  getTotalPrice() {
    return this.order?.orderItemList.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  getTotalItems() {
    return this.order?.orderItemList.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }

  onClose() {
    this.close.emit();
  }

  enableTeamOrder(): void {
    const order = this.orderManagementService.currentOrderSnapshot;
    if (!order || order.teamOrder) return;
    this.orderService.enableTeam(order.orderId).subscribe({
      next: () => {
        this.orderManagementService.updateCurrentOrder().subscribe();
        alert('Đã chuyển sang đơn nhóm');
      },
      error: (err) => console.error(err),
    });
  }

  private buildShareLink(orderId: number): string {
    // Nếu route của bạn là /orders/share/:orderId
    return `${window.location.origin}/orders/share/${orderId}`;

    // Nếu bạn dùng /share/:orderId thì đổi dòng trên thành:
    // return `${window.location.origin}/share/${orderId}`;
  }
  copyShareLink(): void {
    if (!this.shareLink) return;
    navigator.clipboard
      .writeText(this.shareLink)
      .then(() => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 1500);
      })
      .catch(() => {
        // fallback
        try {
          const el = document.createElement('textarea');
          el.value = this.shareLink!;
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
          this.copied = true;
          setTimeout(() => (this.copied = false), 1500);
        } catch (e) {
          console.error(e);
        }
      });
  }

  selectAll(e: MouseEvent) {
    const input = e.target as HTMLInputElement;
    input.select();
  }

  private connectSse(orderId: number): void {
    // nếu đang nghe orderId này rồi thì thôi
    if (this.sseSub && this.order?.orderId === orderId) return;

    this.disconnectSse();

    this.sseSub = this.orderService
      .openTeamSseViaGet(orderId)
      .pipe(
        // Auto reconnect đơn giản 2s mỗi lần lỗi
        retryWhen((errs) =>
          errs.pipe(
            tap((e) => console.warn('SSE lỗi, sẽ thử kết nối lại…', e)),
            delay(2000)
          )
        ),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: ({ event, data }) => {
          switch (event) {
            case 'SNAPSHOT':
              // cập nhật UI theo order snapshot
              this.order = data!;
              break;
            case 'LOCK-ORDER':
              alert('Đơn đã bị khóa');
              if (!this.order) return;
              this.order.orderLocked = true;
              break;
            case 'UNLOCK-ORDER':
              alert('Đơn đã được mở khóa');
              if (!this.order) return;
              this.order.orderLocked = false;
              break;
            case 'DISABLE-ORDER-TEAM':
              const userId = this.authService.getCurrentUserId();
              if (this.order?.ownerId.toLowerCase() != userId) {
                this.order = null;
              }
              this.showSharePanel = false;
              this.disconnectSse();
              this.orderManagementService.setCurrentSharedOrderId(null);
              alert('Đơn đã bị tắt chế độ nhóm');
              break;
            default:
              // 'message' hoặc các event khác
              break;
          }
        },
        error: (e) => {
          console.error('SSE stream dừng do lỗi:', e);
        },
      });
  }

  private disconnectSse(): void {
    if (this.sseSub) {
      this.sseSub.unsubscribe();
      this.sseSub = undefined;
    }
  }

  ngOnDestroy(): void {
    this.disconnectSse();
    this.destroyed$.next();
    this.destroyed$.complete();
    if (this.currentOrderSub) {
      this.currentOrderSub?.unsubscribe();
    }
  }

  get groupedItems(): { userName: string; items: OrderItemResponse[] }[] {
    if (!this.order) return [];
    const groups: Record<
      string,
      { userName: string; items: OrderItemResponse[] }
    > = {};

    for (const item of this.order.orderItemList) {
      console.log('item', item);
      const userId = item.user.userId;
      if (!groups[userId]) {
        groups[userId] = {
          userName: item.user.temporaryUser
            ? `${item.user.firstName} ${item.user.lastName} (Guest)`
            : `${item.user.firstName} ${item.user.lastName}`,
          items: [],
        };
      }
      groups[userId].items.push(item);
    }

    return Object.values(groups);
  }

  canModify(item: OrderItemResponse): boolean {
    const currentUserId = this.authService.getCurrentUserId();
    if (!currentUserId) return false;

    // So sánh owner (ignore case)
    if (
      this.order?.ownerId &&
      this.order.ownerId.toLowerCase() === currentUserId.toLowerCase()
    ) {
      return true;
    }

    // Nếu không phải owner -> chỉ được thao tác item của chính mình (ignore case)
    return item.user.userId.toLowerCase() === currentUserId.toLowerCase();
  }

  isOwner(): boolean {
    const currentUserId = this.authService.getCurrentUserId();
    if (!currentUserId) return false;
    return this.order?.ownerId.toLowerCase() === currentUserId.toLowerCase();
  }

  lockOrder() {
    if (!this.order || this.order.orderLocked) return;
    const ownerId = this.authService.getCurrentUserId();
    if (!ownerId) {
      alert('Vui lòng đăng nhập để thực hiện thao tác này');
      return;
    }
    this.orderService.lockOrder(this.order!.orderId, ownerId).subscribe({
      next: () => {
        this.orderManagementService.updateCurrentOrder().subscribe();
      },
      error: (err) => console.error(err),
    });
  }
  unlockOrder() {
    if (!this.order || !this.order.orderLocked) return;
    const ownerId = this.authService.getCurrentUserId();
    if (!ownerId) {
      alert('Vui lòng đăng nhập để thực hiện thao tác này');
      return;
    }
    this.orderService.unlockOrder(this.order.orderId, ownerId).subscribe({
      next: () => {
        this.orderManagementService.updateCurrentOrder().subscribe();
      },
      error: (err) => console.error(err),
    });
  }
  disableTeamOrder() {
    if (!this.order || !this.order.teamOrder) return;
    this.orderService.disableTeam(this.order.orderId).subscribe({
      next: () => {
        this.orderManagementService.updateCurrentOrder().subscribe();
      },
    });
  }
}
