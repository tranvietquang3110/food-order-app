// src/app/core/interceptors/loading.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  // Có thể loại trừ các URL tĩnh nếu muốn
  private readonly exclude: RegExp[] = [/\.png$/i, /\.jpg$/i];

  constructor(private loading: LoadingService) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const skip = this.exclude.some((re) => re.test(req.url));
    if (!skip) this.loading.show();

    return next.handle(req).pipe(
      finalize(() => {
        if (!skip) this.loading.hide();
      })
    );
  }
}
