import {
    RawCase,
    RawFollowup,
    RawPatient,
    RawPatientListItem,
    RawPatientWithCases,
    RawPickedItem,
    RawStep11,
} from '../models/case-raw-type.model';
import {
    AbnormalitiesDto,
    AnesthesiaDto,
    BloodProductsDto,
    CaseDetailDto,
    CaseListItemDto,
    CaseMetaDto,
    ChromosomalDto,
    ComplicationsDto,
    DiagnosesDto,
    DischargeDto,
    DisplayBloodProductRow,
    DisplayDate,
    DisplayFollowup,
    DisplayTag,
    HospitalAdmissionDto,
    ListDiagnosisSummary,
    ListProcedureSummary,
    OperativeDataDto,
    OrTimelineItem,
    PatientDetailDto,
    PatientInfoDto,
    PatientListItemDto,
    PreOpFactorsDto,
    ProceduresDto,
    ProSpecificFactorDto,
    StatusChip,
} from '../models/case.model';

// API responses → display DTOs. Labels come from the API (`<field>Label`, `<field>Labels`,
// item `name`); nothing here looks codes up.

const DASH = '-';

/** Text, or '-' when blank. */
function str(v: unknown): string {
    if (v === null || v === undefined) return DASH;
    const s = String(v).trim();
    return s === '' ? DASH : s;
}

/** Number with a unit, or '-'. */
function withUnit(v: number | undefined | null, unit: string): string {
    return v === null || v === undefined ? DASH : `${v}${unit}`;
}

function date(v: string | null | undefined): DisplayDate {
    return v ?? null;
}

function bool(v: boolean | undefined | null): boolean {
    return v === true;
}

function yesNo(v: boolean | undefined | null): string {
    return v === undefined || v === null ? DASH : v ? 'Yes' : 'No';
}

/** Code list with its labels as tags. */
function tags(codes: unknown, labels: string[] | undefined): DisplayTag[] {
    return codeList(codes).map((code, i) => ({ code, name: labels?.[i] ?? code }));
}

/** A code list as the API sends it; a single code or an older { CODE: true } map is read too. */
function codeList(v: unknown): string[] {
    if (Array.isArray(v)) return v.map(String);
    if (typeof v === 'string') return v ? [v] : [];
    if (v && typeof v === 'object') return Object.entries(v).filter(([, on]) => on === true).map(([code]) => code);
    return [];
}

/** Labels of a code list without the explicit "None" answer. */
function labelsOf(codes: unknown, labels: string[] | undefined): string[] {
    return tags(codes, labels).filter((t) => t.code !== 'None').map((t) => t.name);
}

function personName(ref?: { firstName?: string; lastName?: string } | null): string {
    if (!ref) return DASH;
    return [ref.firstName, ref.lastName].filter(Boolean).join(' ').trim() || DASH;
}

function location(p: { cityLabel?: string; provinceLabel?: string; countryLabel?: string }): string {
    const parts = [p.cityLabel, p.provinceLabel, p.countryLabel].filter((s): s is string => !!s);
    return parts.length ? parts.join(', ') : DASH;
}

function formatTimelineTime(value: string): string {
    const d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

/** Age from date of birth to today, e.g. "3y 2m", "5 months", "12 days". */
function computeAgeLabel(dob: string | null | undefined): string {
    if (!dob) return DASH;
    const birth = new Date(dob);
    const now = new Date();
    if (isNaN(birth.getTime()) || birth > now) return DASH;

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }

    const totalMonths = years * 12 + months;
    if (totalMonths < 1) return days <= 1 ? '1 day' : `${days} days`;
    if (totalMonths < 24) return days > 0 ? `${totalMonths}m ${days}d` : `${totalMonths} month${totalMonths !== 1 ? 's' : ''}`;
    return months > 0 ? `${years}y ${months}m` : `${years} year${years !== 1 ? 's' : ''}`;
}

// Case detail sections

function mapMeta(raw: RawCase): CaseMetaDto {
    return {
        id: raw._id ?? '',
        localId: str(raw.localId ?? raw.caseId),
        status: str(raw.statusLabel ?? raw.status),
        submittedStep: raw.submittedStep ?? 0,
        hospitalName: raw.hospitalId?.name ?? DASH,
        hospitalCode: raw.hospitalId?.code ?? DASH,
        primarySurgeon: personName(raw.primarySurgeonId),
        primarySurgeonId: raw.primarySurgeonId?._id ?? '',
        createdBy: personName(raw.createdByUserId),
        createdAt: date(raw.createdAt),
    };
}

function mapPatient(raw: RawCase): PatientInfoDto {
    const p = raw.patientId;
    return {
        filled: !!p,
        mrn: str(raw.patientMrn),
        citizenNumber: str(p?.citizenNumber),
        name: str(p?.name),
        fatherName: str(p?.fatherName),
        fatherCitizenNumber: str(p?.fatherCitizenNumber),
        motherName: str(p?.motherName),
        motherCitizenNumber: str(p?.motherCitizenNumber),
        gender: str(p?.genderLabel),
        dob: date(p?.dob),
        bloodGroup: str(p?.bloodGroupLabel),
        phone: str(p?.phone),
        primaryPayor: str(p?.primaryPayorLabel),
        secondaryPayor: str(p?.secondaryPayorLabel),
        country: str(p?.countryLabel),
        province: str(p?.provinceLabel),
        city: str(p?.cityLabel),
        location: p ? location(p) : DASH,
        apgar1min: str(p?.apgar1min),
        apgar5min: str(p?.apgar5min),
        isPremature: bool(p?.isPremature),
        apgarScoresKnown: bool(p?.apgarScoresKnown),
    };
}

function mapHospitalAdmission(raw: RawCase): HospitalAdmissionDto {
    const s = raw.step5HospitalAdmission;
    return {
        filled: !!s,
        hospitalName: str(s?.hospitalName ?? raw.hospitalId?.name),
        admissionDate: date(s?.admissionDate),
        surgeryDate: date(s?.surgeryDate),
        admittedFrom: str(s?.admittedFromLabel),
        heightCm: withUnit(s?.heightCm, ' cm'),
        weightKg: withUnit(s?.weightKg, ' kg'),
        primaryPayor: str(s?.primaryPayorLabel),
        secondaryPayor: str(s?.secondaryPayorLabel),
    };
}

function mapAbnormalities(raw: RawCase): AbnormalitiesDto {
    const s = raw.step3Abnormalities;
    const items = (s?.selectedAbnormalities ?? []).map((a) => ({ code: a.abnormality, name: a.name }));
    return { filled: items.length > 0 || bool(s?.noAbnormality), noAbnormality: bool(s?.noAbnormality), items };
}

function mapChromosomal(raw: RawCase): ChromosomalDto {
    const s = raw.step4ChromosomalSyndromes;
    const chromosomal = tags(s?.selectedChromosomal, s?.selectedChromosomalLabels);
    const syndromes = tags(s?.selectedSyndromes, s?.selectedSyndromesLabels);
    if (s?.otherChromosomalSelected && s.otherChromosomalText) chromosomal.push({ code: 'OTHER', name: `Other: ${s.otherChromosomalText}` });
    if (s?.otherSyndromeSelected && s.otherSyndromeText) syndromes.push({ code: 'OTHER', name: `Other: ${s.otherSyndromeText}` });
    return {
        filled: chromosomal.length > 0 || syndromes.length > 0 || bool(s?.noChromosomalAbnormality) || bool(s?.noSyndromicAbnormality),
        noChromosomal: bool(s?.noChromosomalAbnormality),
        noSyndromic: bool(s?.noSyndromicAbnormality),
        chromosomal,
        syndromes,
    };
}

function mapPreOpFactors(raw: RawCase): PreOpFactorsDto {
    const s = raw.step6PreOpMeds;
    const items = tags(s?.selectedPreOpFactors, s?.selectedPreOpFactorsLabels);
    return { filled: items.length > 0, items };
}

function pickedItem(p: RawPickedItem) {
    return {
        code: p.code,
        displayCode: p.code,
        name: p.name,
        category: str(p.category),
        subsection: str(p.subsection),
    };
}

function mapDiagnoses(raw: RawCase): DiagnosesDto {
    const items = (raw.step7Diagnosis?.selectedDiagnoses ?? []).map((d) => ({ ...pickedItem(d), isPrimary: bool(d.isPrimary) }));
    return { filled: items.length > 0, items };
}

function mapProcedures(raw: RawCase): ProceduresDto {
    const items = (raw.step8Procedures?.selectedProcedures ?? []).map(pickedItem);
    return { filled: items.length > 0, items };
}

function mapProSpecificFactor(raw: RawCase): ProSpecificFactorDto {
    const s = raw.step9ProSpecificFactor;
    const items = tags(s?.proSpecificFactor, s?.proSpecificFactorLabels);
    return { filled: items.length > 0, items, proSpecificFactorComments: str(s?.proSpecificFactorComments) };
}

function mapOperativeData(raw: RawCase): OperativeDataDto {
    const s = raw.step10OperativeData;
    const timeline: OrTimelineItem[] = [];
    const point = (value: string | undefined, label: string, isExit = false): void => {
        if (value) timeline.push({ time: formatTimelineTime(value), label, isExit });
    };
    point(s?.orEntryTime, 'OR Entry');
    point(s?.skinIncisionStart, 'Skin Incision');
    point(s?.skinClosure, 'Skin Closure');
    point(s?.orExitTime, 'OR Exit', true);

    return {
        filled: !!s,
        operationStatus: str(s?.operationStatusLabel),
        operationStatusCode: str(s?.operationStatus),
        operationType: str(s?.operationTypeLabel),
        procedureLocation: str(s?.procedureLocationLabel),
        primarySurgeon: str(s?.primarySurgeon),
        secondarySurgeon: str(s?.secondarySurgeon),
        priorCtOps: str(s?.priorCtOps),
        priorCpbOps: str(s?.priorCpbOps),
        cpbTime: withUnit(s?.cpbTime, ' min'),
        crossClampTime: withUnit(s?.crossClampTimeCpb, ' min'),
        circulatoryArrestTime: withUnit(s?.circulatoryArrestTime, ' min'),
        cerebralNirs: bool(s?.cerebralNirs),
        somaticNirs: bool(s?.somaticNirs),
        pvrMeasured: bool(s?.pvrMeasured),
        autologousTransfusion: bool(raw.step11BloodProducts?.autologousTransfusion),
        extendedThroughMidnight: bool(s?.extendedThroughMidnight),
        endotrachealIntubation: bool(s?.endotrachealIntubation),
        extubatedInOR: bool(s?.extubatedInOP),
        reIntubated: bool(s?.reIntubated),
        timeline,
    };
}

const BLOOD_PRODUCTS: readonly [key: string, label: string][] = [
    ['PackedRbc', 'Packed RBC'], ['Ffp', 'FFP'], ['FreshPlasma', 'Fresh Plasma'], ['Sdp', 'SDP'],
    ['IndivPlatelets', 'Indiv. Platelets'], ['Cryo', 'Cryo'], ['Fwb', 'Fresh Whole Blood'], ['WholeBlood', 'Whole Blood'],
];

function productRow(s: RawStep11, key: string, label: string): DisplayBloodProductRow | null {
    const units = (period: string): number => Number(s[`bp${period}${key}`] ?? 0) || 0;
    const row = { label, during: units('During'), within24h: units('Within'), after24h: units('After') };
    return row.during || row.within24h || row.after24h ? row : null;
}

function mapBloodProducts(raw: RawCase): BloodProductsDto {
    const s = raw.step11BloodProducts;
    return {
        filled: !!s,
        transfusionUsage: yesNo(s?.transfusionUsage),
        hematocritFirst: withUnit(s?.hematocritFirst, '%'),
        hematocritLast: withUnit(s?.hematocritLast, '%'),
        transfusionDuringProc: bool(s?.transfusionDuringProc),
        transfusionWithin24h: bool(s?.transfusionWithin24h),
        transfusionAfter24h: bool(s?.transfusionAfter24h),
        autologousTransfusion: bool(s?.autologousTransfusion),
        cellSaverReinfused: bool(s?.cellSaverReinfused),
        productRows: s ? BLOOD_PRODUCTS.map(([k, l]) => productRow(s, k, l)).filter((r): r is DisplayBloodProductRow => r !== null) : [],
    };
}

function mapAnesthesia(raw: RawCase): AnesthesiaDto {
    const s = raw.step13Anesthesia;
    const op = raw.step10OperativeData;
    const cx = raw.step14Complications;
    return {
        filled: !!s,
        primaryAnesthesiologist: str(s?.primAnesName),
        preopMedCategories: labelsOf(s?.preopMedCat, s?.preopMedCatLabels).join(', ') || DASH,
        preopSedation: bool(s?.preopSed),
        inductionDateTime: date(op?.inductionDt),
        patientLocationTransfer: date(op?.pLocTransDt),
        artLine: bool(s?.artLine),
        centralPressureLine: bool(s?.percCentPress),
        ultrasoundGuidance: str(s?.ultraGuideLabel),
        neuroMonitor: bool(s?.neuroMonitor),
        tee: bool(s?.tee),
        cutdown: bool(s?.cutdown),
        cvpPlaced: bool(s?.cvpPlaced),
        icuTypeVent: bool(s?.icuTypeVent),
        lowIntraopTemp: withUnit(s?.lowIntraopTemp, '°C'),
        airwaySite: str(s?.airwaySiteLabel),
        airwaySizeLma: str(s?.airwaySizeLmaLabel),
        airwaySizeIntub: str(s?.airwaySizeIntubLabel),
        cuffed: bool(s?.cuffed),
        intraopPharm: labelsOf(s?.intraopPharm, s?.intraopPharmLabels),
        pacuPharm: labelsOf(s?.pacuPharm, s?.pacuPharmLabels),
        adverseEvents: labelsOf(s?.anesAdverseEvents, s?.anesAdverseEventsLabels),
        pacuArrivalDateTime: date(cx?.pacuArrivalDt),
        pacuFiO2: withUnit(cx?.pacuFiO2, '%'),
        pacuMechSupport: str(cx?.pacuMechSupportLabel),
        pacuPulseOx: withUnit(cx?.pacuPulseOx, '%'),
        pacuTempSite: str(cx?.pacuTempSiteLabel),
        pacuPacemaker: bool(cx?.pacuPacemaker),
        pacuPacemakerSite: str(cx?.pacuPacemakerSiteLabel),
        pacuPacemakerType: str(cx?.pacuPacemakerTypeLabel),
        pacuDemise: bool(s?.pacuDemise),
        felRes: bool(s?.felRes),
        felResName: str(s?.felResName),
        crna: bool(s?.crna),
        crnaName: str(s?.crnaName),
    };
}

function mapComplications(raw: RawCase): ComplicationsDto {
    const s = raw.step14Complications;
    const items = (s?.selectedComplications ?? []).map((c) => ({
        key: c.complication,
        label: c.name,
        date: date(c.date),
        notes: str(c.notes),
    }));
    return { filled: !!s && (items.length > 0 || bool(s.noComplications)), noComplications: bool(s?.noComplications), items };
}

function mapDischarge(raw: RawCase): DischargeDto {
    const s = raw.step15Discharge;
    return {
        filled: !!s?.dischargeStatus,
        dischargeStatus: str(s?.dischargeStatusLabel),
        dischargeStatusCode: s?.dischargeStatus ?? '',
        dischargeDate: date(s?.dischargeDate),
        dischargeLocation: str(s?.dischargeLocationLabel),
        databaseDischargeStatus: str(s?.databaseDischargeStatus),
        databaseDischargeDate: date(s?.databaseDischargeDate),
        readmission30Day: yesNo(s?.readmission30Day),
        readmissionDate: date(s?.readmissionDate),
        readmissionReason: str(s?.readmissionReason),
        status30Days: str(s?.status30Days),
        verificationMethod: str(s?.verificationMethodLabel),
    };
}

function mapFollowups(raw: RawCase): DisplayFollowup[] {
    return (raw.followups ?? []).map((f: RawFollowup) => ({
        id: f._id,
        followupDate: date(f.followupDate),
        patientStatus: str(f.patientStatus),
        causeOfDeath: str(f.causeOfDeath),
        readmissionRequested: bool(f.readmissionRequested),
        readmissionDate: date(f.readmissionDate),
        readmissionReason: str(f.readmissionReason),
        conductedByName: personName(f.conductedBy),
        notes: str(f.notes),
    }));
}

export function mapToCaseDetailDto(raw: RawCase): CaseDetailDto {
    return {
        meta: mapMeta(raw),
        patient: mapPatient(raw),
        hospitalAdmission: mapHospitalAdmission(raw),
        abnormalities: mapAbnormalities(raw),
        chromosomal: mapChromosomal(raw),
        preOpFactors: mapPreOpFactors(raw),
        diagnoses: mapDiagnoses(raw),
        procedures: mapProcedures(raw),
        proSpecificFactor: mapProSpecificFactor(raw),
        operativeData: mapOperativeData(raw),
        bloodProducts: mapBloodProducts(raw),
        anesthesia: mapAnesthesia(raw),
        complications: mapComplications(raw),
        discharge: mapDischarge(raw),
        followups: mapFollowups(raw),
    };
}

// Case list

function chip(code: string | undefined, label: string | undefined): StatusChip {
    return { code: code ?? '', label: str(label ?? code) };
}

function listSummary(list: RawPickedItem[] | undefined, pickPrimary: boolean): ListDiagnosisSummary | ListProcedureSummary {
    if (!list?.length) return { primaryName: DASH, primaryCode: DASH, additionalCount: 0 };
    const first = (pickPrimary ? list.find((d) => d.isPrimary) : undefined) ?? list[0];
    return { primaryName: str(first.name), primaryCode: str(first.code), additionalCount: list.length - 1 };
}

export function mapToCaseListItemDto(raw: RawCase, patient: RawPatient | undefined = raw.patientId): CaseListItemDto {
    const p = patient;
    const op = raw.step10OperativeData;
    const step = raw.submittedStep ? `Step ${raw.submittedStep}` : DASH;
    const team = raw.teamId;

    const base = {
        id: raw._id,
        localId: str(raw.localId ?? raw.caseId),
        patientName: str(p?.name),
        patientMrn: str(raw.patientMrn ?? p?.mrn),
        patientCitizenNumber: str(p?.citizenNumber ?? raw.patientCitizenNo),
        patientGender: str(p?.genderLabel),
        patientGenderCode: str(p?.gender),
        patientDob: date(p?.dob),
        patientAgeLabel: computeAgeLabel(p?.dob),
        patientBloodGroup: str(p?.bloodGroupLabel),
        operationStatus: chip(op?.operationStatus, op?.operationStatusLabel),
        hospitalName: str(raw.hospitalId?.name),
        hospitalCode: str(raw.hospitalId?.code),
        stage: step,
        stageLabel: step,
        status: chip(raw.status, raw.statusLabel),
        isSoloSubmission: !team,
        teamId: typeof team === 'string' ? team : team?._id ?? null,
        ownerDoctor: personName(raw.primarySurgeonId),
        updatedByUserId: personName(raw.updatedByUserId),
        followups: (raw.followups?.length ?? 0) > 0,
        surgeryDate: str(raw.step5HospitalAdmission?.surgeryDate),
        operationType: str(op?.operationTypeLabel),
        diagnosis: listSummary(raw.step7Diagnosis?.selectedDiagnoses, true),
        procedure: listSummary(raw.step8Procedures?.selectedProcedures, false),
        createdAt: date(raw.createdAt),
        lastModifiedAt: date(raw.lastModifiedAt),
    };

    const _search = [
        base.patientName, base.patientMrn, base.patientCitizenNumber,
        base.hospitalName, base.hospitalCode, base.ownerDoctor,
        base.diagnosis.primaryName, base.diagnosis.primaryCode,
        base.procedure.primaryName, base.procedure.primaryCode,
        base.status.label, base.stage,
    ].filter((s) => s && s !== DASH).join(' ').toLowerCase();

    return { ...base, _search };
}

export function mapToCaseList(raws: RawCase[]): CaseListItemDto[] {
    return raws.map((r) => mapToCaseListItemDto(r));
}

// Patients

function mapPatientCore(p: RawPatient) {
    return {
        id: p._id,
        mrn: str(p.mrn),
        primaryMrn: str(p.primaryMrn),
        citizenNumber: str(p.citizenNumber),
        fatherName: str(p.fatherName),
        fatherCitizenNumber: str(p.fatherCitizenNumber),
        motherName: str(p.motherName),
        motherCitizenNumber: str(p.motherCitizenNumber),
        name: str(p.name),
        gender: str(p.genderLabel),
        genderCode: str(p.gender),
        dob: date(p.dob),
        ageLabel: computeAgeLabel(p.dob),
        bloodGroup: str(p.bloodGroupLabel),
        country: str(p.countryLabel),
        province: str(p.provinceLabel),
        city: str(p.cityLabel),
        location: location(p),
        createdAt: date(p.createdAt),
        lastModifiedAt: date(p.updatedAt),
        apgar1min: str(p.apgar1min),
        apgar5min: str(p.apgar5min),
        isPremature: bool(p.isPremature),
        apgarScoresKnown: bool(p.apgarScoresKnown),
    };
}

export function mapToPatientListItemDto(raw: RawPatientListItem): PatientListItemDto {
    const base = {
        ...mapPatientCore(raw),
        doctorName: str(raw.lastDoctor?.name),
        doctorId: raw.lastDoctor?._id ?? '',
        casesCount: raw.casesCount ?? 0,
    };
    const _search = [
        base.name, base.mrn, base.citizenNumber, base.gender, base.bloodGroup,
        base.country, base.province, base.city, base.doctorName,
    ].filter((s) => s && s !== DASH).join(' ').toLowerCase();
    return { ...base, _search };
}

export function mapToPatientList(raws: RawPatientListItem[]): PatientListItemDto[] {
    return raws.map(mapToPatientListItemDto);
}

export function mapToPatientDetailDto(raw: RawPatientWithCases): PatientDetailDto {
    const surgeon = raw.cases?.[0]?.primarySurgeonId;
    return {
        ...mapPatientCore(raw),
        phone: str(raw.phone),
        weight: str(raw.weight),
        weightUnit: str(raw.weightUnit),
        primaryPayor: str(raw.primaryPayorLabel),
        secondaryPayor: str(raw.secondaryPayorLabel),
        doctorName: personName(surgeon),
        doctorId: surgeon?._id ?? '',
        cases: (raw.cases ?? []).map((c) => mapToCaseListItemDto({ ...c, patientMrn: c.patientMrn ?? raw.mrn }, raw)),
    };
}
