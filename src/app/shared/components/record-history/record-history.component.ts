import {DatePipe} from '@angular/common';
import {HttpResponse} from '@angular/common/http';
import {Component, HostListener, computed, inject, input, signal} from '@angular/core';
import {Permission} from '../../../core/constants/permissions';
import {AuthService} from '../../../core/services/auth.service';
import {RequestService} from '../../../core/services/request.service';
import {HISTORY_API_URL} from '../../../utils/api.url.constants';

/** Record types the API keeps history for (backend: AUDIT_RESOURCE_TYPES). */
export type HistoryResourceType = 'Case' | 'Patient' | 'Followup' | 'User' | 'Role' | 'Team' | 'Lov';

interface HistoryChange {
    field: string;
    from: unknown;
    to: unknown;
}

interface HistoryEntry {
    _id: string;
    action: string;
    createdAt: string;
    actor?: { userId?: { firstName?: string; lastName?: string; email?: string } | null; role?: string };
    changes?: HistoryChange[];
    metadata?: { steps?: number[] };
}

const PAGE_SIZE = 20;

/**
 * "History" row action: a button that opens a side panel with who changed what on the
 * record, newest first. Shown only to users with the history permission.
 *
 *   <app-record-history resourceType="User" [resourceId]="user._id" [label]="user.name" />
 */
@Component({
    selector: 'app-record-history',
    standalone: true,
    imports: [DatePipe],
    templateUrl: './record-history.component.html',
    styleUrl: './record-history.component.scss',
})
export class RecordHistoryComponent {
    readonly resourceType = input.required<HistoryResourceType>();
    readonly resourceId = input.required<string>();
    /** Shown in the panel header, e.g. the patient name or MRN. */
    readonly label = input<string>('');

    private readonly request = inject(RequestService);
    private readonly auth = inject(AuthService);

    readonly allowed = computed(() => this.auth.hasPermission(Permission.AuditLogsView));
    readonly open = signal(false);
    readonly loading = signal(false);
    readonly failed = signal(false);
    readonly entries = signal<HistoryEntry[]>([]);
    readonly total = signal(0);
    private page = 1;

    show(): void {
        this.entries.set([]);
        this.total.set(0);
        this.page = 1;
        this.open.set(true);
        this.load();
    }

    close(): void {
        this.open.set(false);
    }

    @HostListener('document:keydown.escape')
    onEscape(): void {
        if (this.open()) this.close();
    }

    load(): void {
        this.loading.set(true);
        this.failed.set(false);
        this.request
            .getRequest(`${HISTORY_API_URL}/${this.resourceType()}/${this.resourceId()}`, {page: this.page, limit: PAGE_SIZE})
            .subscribe({
                next: (res: HttpResponse<any>) => {
                    this.loading.set(false);
                    this.entries.update((list) => [...list, ...(res.body?.data ?? [])]);
                    this.total.set(res.body?.pagination?.total ?? this.entries().length);
                    this.page++;
                },
                error: () => {
                    this.loading.set(false);
                    this.failed.set(true);
                },
            });
    }

    actorName(e: HistoryEntry): string {
        const u = e.actor?.userId;
        return u ? [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || 'Unknown user' : 'System';
    }

    /** "case.submit" → "Submit", "patient.update" → "Update". */
    actionLabel(action: string): string {
        const verb = action.split('.')[1] ?? action;
        return verb.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
    }

    /** "dischargeDate" → "Discharge date", "step10OperativeData" → "Step 10 operative data". */
    fieldLabel(field: string): string {
        const spaced = field.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/([0-9])([A-Z])/g, '$1 $2').toLowerCase();
        return spaced.charAt(0).toUpperCase() + spaced.slice(1);
    }

    formatValue(v: unknown): string {
        if (v === null || v === undefined || v === '') return '-';
        if (typeof v === 'boolean') return v ? 'Yes' : 'No';
        if (Array.isArray(v)) return v.length ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(', ') : '-';
        if (typeof v === 'object') return JSON.stringify(v);
        const s = String(v);
        return /^\d{4}-\d{2}-\d{2}T/.test(s) ? new Date(s).toLocaleString('en-GB', {dateStyle: 'medium', timeStyle: 'short'}) : s;
    }
}
