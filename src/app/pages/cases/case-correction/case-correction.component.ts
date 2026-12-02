import {Component, EventEmitter, Input, OnChanges, Output, inject, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse, HttpResponse} from '@angular/common/http';
import {RequestService} from '../../../core/services/request.service';
import {ToastService} from '../../../core/services/toast.service';
import {CASES_API_URL} from '../../../utils/api.url.constants';

/** Patient field groups - the server applies the same rules (datanurse-be: src/constants/patient-fields.ts). */
const PATIENT_GROUPS: { key: 'identity' | 'contact' | 'changing'; title: string; confirm: boolean; fields: { key: string; label: string; type?: string }[] }[] = [
  {
    key: 'identity', title: 'Identity and birth', confirm: true, fields: [
      {key: 'name', label: 'Name'}, {key: 'dob', label: 'Date of birth', type: 'date'}, {key: 'gender', label: 'Gender'},
      {key: 'fatherName', label: 'Father name'}, {key: 'fatherCitizenNumber', label: 'Father CNIC'},
      {key: 'motherName', label: 'Mother name'}, {key: 'motherCitizenNumber', label: 'Mother CNIC'},
      {key: 'bloodGroup', label: 'Blood group'}, {key: 'birthWeight', label: 'Birth weight'},
      {key: 'birthCountry', label: 'Birth country'}, {key: 'birthProvince', label: 'Birth province'},
      {key: 'birthDistrict', label: 'Birth district'}, {key: 'birthCity', label: 'Birth city'},
      {key: 'deliveryInfo', label: 'Delivery info'}, {key: 'deliveryMethod', label: 'Delivery method'},
    ],
  },
  {
    key: 'contact', title: 'Contact', confirm: true, fields: [
      {key: 'phone', label: 'Phone'}, {key: 'secondaryPhoneNumber', label: 'Secondary phone'},
      {key: 'country', label: 'Country'}, {key: 'province', label: 'Province'},
      {key: 'district', label: 'District'}, {key: 'city', label: 'City'},
    ],
  },
  {
    key: 'changing', title: 'Changes over time', confirm: false, fields: [
      {key: 'weight', label: 'Current weight'}, {key: 'weightUnit', label: 'Weight unit'},
      {key: 'primaryPayor', label: 'Primary payor'}, {key: 'secondaryPayor', label: 'Secondary payor'},
    ],
  },
];

const STEPS: { n: number; key: string; label: string }[] = [
  {n: 3, key: 'step3Abnormalities', label: 'Congenital abnormalities'},
  {n: 4, key: 'step4ChromosomalSyndromes', label: 'Chromosomal & syndromes'},
  {n: 5, key: 'step5HospitalAdmission', label: 'Hospital admission'},
  {n: 6, key: 'step6PreOpMeds', label: 'Pre-op factors'},
  {n: 7, key: 'step7Diagnosis', label: 'Diagnosis'},
  {n: 8, key: 'step8Procedures', label: 'Procedures'},
  {n: 9, key: 'step9ProSpecificFactor', label: 'Procedure specific factors'},
  {n: 10, key: 'step10OperativeData', label: 'Operative data'},
  {n: 11, key: 'step11BloodProducts', label: 'Blood products'},
  {n: 12, key: 'step12ProcedureDetails', label: 'Procedure details'},
  {n: 13, key: 'step13Anesthesia', label: 'Anesthesia'},
  {n: 14, key: 'step14Complications', label: 'Complications'},
  {n: 15, key: 'step15Discharge', label: 'Discharge'},
];

interface FieldRow { key: string; kind: 'text' | 'bool' | 'json'; value: any; original: any; }

/**
 * Admin correction of a submitted case (permission cases:correct).
 * Any step 3 to 15 and the patient's details can be corrected, except the CNIC,
 * primary surgeon and hospital. Identity and contact changes need a confirmation;
 * every change is written to the audit log with the old and new value.
 */
@Component({
  selector: 'app-case-correction',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './case-correction.component.html',
  styleUrl: './case-correction.component.scss',
})
export class CaseCorrectionComponent implements OnChanges {
  @Input() rawCase: any = null;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<any>();

  private readonly request = inject(RequestService);
  private readonly toast = inject(ToastService);

  readonly groups = PATIENT_GROUPS;
  readonly steps = STEPS;
  tab = signal<'patient' | 'steps'>('patient');
  stepKey = signal<string>('step5HospitalAdmission');
  saving = signal(false);
  confirmFields = signal<string[] | null>(null);

  patient: Record<string, any> = {};
  private patientOriginal: Record<string, any> = {};
  stepRows: Record<string, FieldRow[]> = {};
  jsonErrors: Record<string, string> = {};

  ngOnChanges(): void {
    const p = this.rawCase?.patientId || {};
    this.patient = {};
    for (const g of PATIENT_GROUPS) for (const f of g.fields) {
      let v = p[f.key] ?? '';
      if (f.type === 'date' && v) v = String(v).slice(0, 10);
      this.patient[f.key] = v;
    }
    this.patientOriginal = {...this.patient};
    this.stepRows = {};
    for (const s of STEPS) this.stepRows[s.key] = this.toRows(this.rawCase?.[s.key]);
  }

  /** Labels and the hospital name are added by the API for display; they are not stored. */
  private static isDisplayOnly(key: string): boolean {
    return key.endsWith('Label') || key.endsWith('Labels') || key === 'hospitalName';
  }

  private toRows(obj: any): FieldRow[] {
    if (!obj || typeof obj !== 'object') return [];
    return Object.entries(obj).filter(([key]) => !CaseCorrectionComponent.isDisplayOnly(key)).map(([key, value]) => {
      const kind: FieldRow['kind'] = typeof value === 'boolean' ? 'bool' : (value !== null && typeof value === 'object') ? 'json' : 'text';
      const shown = kind === 'json' ? JSON.stringify(value, null, 2) : (value ?? '');
      return {key, kind, value: shown, original: shown};
    });
  }

  get currentRows(): FieldRow[] { return this.stepRows[this.stepKey()] || []; }
  get stepLabel(): string { const s = STEPS.find((x) => x.key === this.stepKey()); return s ? `Step ${s.n} · ${s.label}` : ''; }

  changedPatientFields(): string[] {
    return Object.keys(this.patient).filter((k) => String(this.patient[k] ?? '') !== String(this.patientOriginal[k] ?? ''));
  }

  changedSteps(): string[] {
    return STEPS.map((s) => s.key).filter((k) => (this.stepRows[k] || []).some((r) => String(r.value) !== String(r.original)));
  }

  hasChanges(): boolean { return this.changedPatientFields().length > 0 || this.changedSteps().length > 0; }

  private buildStep(key: string): any {
    const out: any = {...(this.rawCase?.[key] || {})};
    for (const r of this.stepRows[key] || []) {
      if (r.kind === 'json') {
        try { out[r.key] = r.value === '' ? null : JSON.parse(r.value); delete this.jsonErrors[`${key}.${r.key}`]; } catch {
          this.jsonErrors[`${key}.${r.key}`] = 'Not valid JSON';
          throw new Error(`Step field "${r.key}" is not valid JSON`);
        }
      } else if (r.kind === 'bool') {
        out[r.key] = r.value === true || r.value === 'true';
      } else {
        out[r.key] = r.value;
      }
    }
    return out;
  }

  save(confirmed = false): void {
    if (!this.hasChanges() || this.saving()) return;
    let steps: any = {};
    try {
      for (const k of this.changedSteps()) steps[k] = this.buildStep(k);
    } catch (e: any) {
      this.toast.show(e.message, 'error');
      return;
    }
    const changed = this.changedPatientFields();
    const patient = changed.length ? Object.fromEntries(changed.map((k) => [k, this.patient[k]])) : null;

    // Identity and contact changes are confirmed in the dialog first.
    const needConfirm = changed.filter((k) => PATIENT_GROUPS.find((g) => g.confirm && g.fields.some((f) => f.key === k)));
    if (needConfirm.length && !confirmed) { this.confirmFields.set(needConfirm); return; }

    this.saving.set(true);
    this.request.putRequest(`${CASES_API_URL}/${this.rawCase._id}`, {
      steps, patient, confirmed, clientVersion: this.rawCase.syncVersion || 0,
    }).subscribe({
      next: (res: HttpResponse<any>) => {
        this.saving.set(false);
        this.confirmFields.set(null);
        this.toast.show('Case corrected. The change is in the audit log.', 'success');
        this.saved.emit(res.body?.data);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        if (err.status === 428) { this.confirmFields.set(err.error?.error?.details?.fields || needConfirm); return; }
        this.toast.show(err.error?.message || err.message || 'Could not save the correction', 'error');
      },
    });
  }

  fieldLabel(key: string): string {
    for (const g of PATIENT_GROUPS) { const f = g.fields.find((x) => x.key === key); if (f) return f.label; }
    return key;
  }
}
