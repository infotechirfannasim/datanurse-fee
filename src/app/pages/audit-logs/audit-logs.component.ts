import {Component, OnInit, inject, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse, HttpResponse} from '@angular/common/http';
import {RequestService} from '../../core/services/request.service';
import {ToastService} from '../../core/services/toast.service';
import {AUDIT_LOGS_API_URL, AUDIT_LOG_FACETS_API_URL, USERS_API_URL} from '../../utils/api.url.constants';
import {ROLE_LABELS} from '../../utils/app-constants';

/**
 * Audit log (permission AUDIT_LOG_VIEW): what people did, in every module, with the
 * old and new value of each changed field. Names are read live from the user record.
 * Entries are kept for one year.
 */
@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit-logs.component.html',
  styleUrl: './audit-logs.component.scss',
})
export class AuditLogsComponent implements OnInit {
  private readonly request = inject(RequestService);
  private readonly toast = inject(ToastService);

  readonly roleLabels = ROLE_LABELS;
  loading = signal(false);
  rows = signal<any[]>([]);
  pagination = signal<any>(null);
  modules = signal<string[]>([]);
  actions = signal<string[]>([]);
  users = signal<{ _id: string; name: string }[]>([]);
  expanded = signal<string | null>(null);

  filters = { userId: '', module: '', action: '', status: '', resourceId: '', from: '', to: '' };
  page = 1;
  readonly limit = 25;

  ngOnInit(): void {
    this.request.getRequest(AUDIT_LOG_FACETS_API_URL).subscribe({
      next: (r: HttpResponse<any>) => { this.modules.set(r.body?.data?.modules || []); this.actions.set(r.body?.data?.actions || []); },
    });
    this.request.getRequest(USERS_API_URL, { limit: 100 }).subscribe({
      next: (r: HttpResponse<any>) => this.users.set((r.body?.data || []).map((u: any) => ({ _id: u._id, name: `${u.firstName || ''} ${u.lastName || ''}`.trim() }))),
    });
    this.load();
  }

  load(page = 1): void {
    this.page = page;
    this.loading.set(true);
    const params: any = { page, limit: this.limit };
    for (const [k, v] of Object.entries(this.filters)) if (v) params[k] = v;
    this.request.getRequest(AUDIT_LOGS_API_URL, params).subscribe({
      next: (r: HttpResponse<any>) => {
        this.loading.set(false);
        this.rows.set(r.body?.data || []);
        this.pagination.set(r.body?.meta?.pagination || null);
      },
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.toast.show(e.error?.message || 'Could not load the audit log', 'error');
      },
    });
  }

  reset(): void {
    this.filters = { userId: '', module: '', action: '', status: '', resourceId: '', from: '', to: '' };
    this.load(1);
  }

  actorName(row: any): string {
    const u = row?.actor?.userId;
    return u && typeof u === 'object' ? `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email : 'System';
  }

  toggle(id: string): void { this.expanded.set(this.expanded() === id ? null : id); }

  show(v: any): string {
    if (v === null || v === undefined || v === '') return '—';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  }
}
