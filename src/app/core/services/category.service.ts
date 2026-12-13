import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../envirnments/env.local';

export interface Category {
  id: number;
  name: string;
  description?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  productCount?: number;
}

export interface CreateCategory {
  name: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private apiUrl = `${environment.baseUrl}${environment.port}/api/Category`;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl);
  }

  getCategoryById(id: number): Observable<Category> {
    return this.http.get<Category>(
      `${this.apiUrl}/${id}`
    );
  }

  createCategory(
    category: CreateCategory
  ): Observable<Category> {

    return this.http.post<Category>(
      this.apiUrl,
      category
    );
  }

  updateCategory(
    id: number,
    category: CreateCategory
  ): Observable<any> {

    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      category
    );
  }

  deleteCategory(id: number): Observable<any> {

    return this.http.delete<any>(
      `${this.apiUrl}/${id}`
    );
  }

  updateCategoryStatus(
    id: number,
    isActive: boolean
  ): Observable<any> {

    return this.http.patch<any>(
      `${this.apiUrl}/${id}/status`,
      isActive
    );
  }
}