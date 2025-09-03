import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../model/response/api-response';
import { FoodResponse } from '../../model/response/food-response';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FoodService {
  private base = `${environment.apiUrl}/foods`;

  constructor(private http: HttpClient) {}

  // GET /foods/all
  getAllFoods(): Observable<ApiResponse<FoodResponse[]>> {
    return this.http.get<ApiResponse<FoodResponse[]>>(`${this.base}/all`);
  }
}
