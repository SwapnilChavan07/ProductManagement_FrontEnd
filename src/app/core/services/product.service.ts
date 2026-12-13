import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../envirnments/env.local';

export interface CreateProduct {
  name: string;
  description: string;
  price: number;
  stock: number;
  brandId: number;
  categoryId: number;
  supplierId: number | null;
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  brandId: number | null;
  categoryId: number | null;
  supplierId: number | null;
  isActive: boolean;
}

export interface StockAdjustment {
  quantity: number;
  reason: string;
}

export interface InventoryHistory {
  id: number;
  productId: number;
  previousStock: number;
  newStock: number;
  quantityChanged: number;
  changeType: string;
  reason: string | null;
  createdAt: string;
}

export interface ProductQuery {
  categoryId?: number;
  brandId?: number;
  supplierId?: number;
  isActive?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
}

export interface PagedProductResponse {
  items: ProductResponse[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl =
    `${environment.baseUrl}${environment.port}/api/Products`;

  constructor(
    private http: HttpClient
  ) {}

  createProduct(
    product: CreateProduct
  ): Observable<ProductResponse> {

    return this.http.post<ProductResponse>(
      this.apiUrl,
      product
    );
  }

  getProducts(): Observable<any[]> {

    return this.http.get<any[]>(
      this.apiUrl
    );
  }

  getPagedProducts(
    query: ProductQuery
  ): Observable<PagedProductResponse> {

    let params: any = {
      page: query.page,
      pageSize: query.pageSize,
      sortOrder: query.sortOrder
    };

    if (query.search) {
      params.search = query.search;
    }

    if (query.categoryId) {
      params.categoryId =
        query.categoryId;
    }

    if (query.brandId) {
      params.brandId =
        query.brandId;
    }

    if (query.supplierId) {
      params.supplierId =
        query.supplierId;
    }

    if (query.isActive !== undefined) {
      params.isActive =
        query.isActive;
    }

    if (query.minPrice !== undefined) {
      params.minPrice =
        query.minPrice;
    }

    if (query.maxPrice !== undefined) {
      params.maxPrice =
        query.maxPrice;
    }

    if (query.sortBy) {
      params.sortBy =
        query.sortBy;
    }

    return this.http.get<PagedProductResponse>(
      `${this.apiUrl}/search`,
      {
        params
      }
    );
  }

  getProductById(
    id: number
  ): Observable<any> {

    return this.http.get<any>(
      `${this.apiUrl}/${id}`
    );
  }

  updateProduct(
    id: number,
    product: any
  ): Observable<any> {

    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      product
    );
  }

  deleteProduct(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  increaseStock(
    id: number,
    adjustment: StockAdjustment
  ): Observable<any> {

    return this.http.patch<any>(
      `${this.apiUrl}/${id}/stock/increase`,
      adjustment
    );
  }

  decreaseStock(
    id: number,
    adjustment: StockAdjustment
  ): Observable<any> {

    return this.http.patch<any>(
      `${this.apiUrl}/${id}/stock/decrease`,
      adjustment
    );
  }

  getInventoryHistory(
    productId: number
  ): Observable<InventoryHistory[]> {

    return this.http.get<InventoryHistory[]>(
      `${environment.baseUrl}${environment.port}/api/InventoryHistory/product/${productId}`
    );
  }

  updateStatus(
    id: number,
    isActive: boolean
  ): Observable<any> {

    return this.http.patch<any>(
      `${this.apiUrl}/${id}/status?isActive=${isActive}`,
      {}
    );
  }
}