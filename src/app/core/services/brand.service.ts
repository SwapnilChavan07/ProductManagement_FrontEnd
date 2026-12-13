import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../envirnments/env.local';

export interface Brand {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  productCount: number;
}

export interface CreateBrand {
  name: string;
  description: string;
}

export interface UpdateBrand {
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class BrandService {

  private apiUrl = `${environment.baseUrl}${environment.port}/api/Brand`;

  constructor(private http: HttpClient) {}

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(this.apiUrl);
  }

  getBrandById(id: number): Observable<Brand> {
    return this.http.get<Brand>(
      `${this.apiUrl}/${id}`
    );
  }

  createBrand(
    brand: CreateBrand
  ): Observable<Brand> {
    return this.http.post<Brand>(
      this.apiUrl,
      brand
    );
  }

  updateBrand(
    id: number,
    brand: UpdateBrand
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      brand
    );
  }

  deleteBrand(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  updateBrandStatus(
    id: number,
    isActive: boolean
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/status`,
      null,
      {
        params: {
          isActive: isActive.toString()
        }
      }
    );
  }
}