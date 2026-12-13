import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../envirnments/env.local';


interface AuditLog {
  id: number;
  userId: number | null;
  action: string;
  entityName: string;
  entityId: string | null;
  description: string | null;
  createdAt: string;
}

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.css'
})
export class AuditLogs implements OnInit {

  private apiUrl = `${environment.baseUrl}${environment.port}/api/AuditLogs`;

  logs: AuditLog[] = [];
  filteredLogs: AuditLog[] = [];

  searchText = '';
  selectedAction = '';

  isLoading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<AuditLog[]>(this.apiUrl).subscribe({

      next: logs => {
        this.logs = logs;
        this.filteredLogs = [...logs];
        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('AUDIT LOG ERROR:', error);

        this.errorMessage =
          'Failed to load audit logs.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  applyFilters(): void {
    const search =
      this.searchText.trim().toLowerCase();

    this.filteredLogs = this.logs.filter(log =>
      (!search ||
        log.action.toLowerCase().includes(search) ||
        log.entityName.toLowerCase().includes(search) ||
        (log.description || '')
          .toLowerCase()
          .includes(search)) &&
      (!this.selectedAction ||
        log.action === this.selectedAction)
    );
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedAction = '';
    this.filteredLogs = [...this.logs];
  }
}