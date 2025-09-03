// src/app/core/services/loading.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _counter = 0; // đếm request đang chạy
  private _isLoading$ = new BehaviorSubject<boolean>(false);
  readonly isLoading$: Observable<boolean> = this._isLoading$.asObservable();

  show() {
    this._counter++;
    if (!this._isLoading$.value) this._isLoading$.next(true);
  }

  hide() {
    this._counter = Math.max(0, this._counter - 1);
    if (this._counter === 0 && this._isLoading$.value)
      this._isLoading$.next(false);
  }

  set(active: boolean) {
    this._counter = active ? Math.max(1, this._counter) : 0;
    this._isLoading$.next(active);
  }
}
