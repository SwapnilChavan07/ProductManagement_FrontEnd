import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../envirnments/env.local';

export interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  productCount: number;
}

export interface CreateSupplier {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface UpdateSupplier {
  name: string;
  email: string;
  phone: string;
  address: string;
}

@Injectable({
  providedIn: 'root'
})
export class SupplierService {

  private apiUrl =
    `https://localhost:${environment.port}/api/Supplier`;

  constructor(private http: HttpClient) {}

  getSuppliers(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(this.apiUrl);
  }

  getSupplierById(id: number): Observable<Supplier> {
    return this.http.get<Supplier>(
      `${this.apiUrl}/${id}`
    );
  }

  createSupplier(
    supplier: CreateSupplier
  ): Observable<Supplier> {
    return this.http.post<Supplier>(
      this.apiUrl,
      supplier
    );
  }

  updateSupplier(
    id: number,
    supplier: UpdateSupplier
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}`,
      supplier
    );
  }

  deleteSupplier(id: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`
    );
  }

  updateStatus(
    id: number,
    isActive: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/${id}/status?isActive=${isActive}`,
      {}
    );
  }
}