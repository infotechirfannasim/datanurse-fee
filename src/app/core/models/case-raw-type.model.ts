// API response shapes. Field types follow the backend's case step spec
// (datanurse-be: src/constants/case-steps.ts). Every coded value comes with its label:
// one code → `<field>Label`, a code list → `<field>Labels`, a picked item → `name`.
// Templates use CaseDetailDto (core/mapper/case-detail.mapper.ts), not these.

export interface RawUserRef {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
}

export interface RawHospitalRef {
    _id: string;
    code: string;
    name: string;
}

export interface RawPatient {
    _id: string;
    mrn: string;
    primaryMrn?: string;
    createdByUserId: string;
    citizenNumber?: string;
    localId?: string;
    name: string;
    fatherName?: string;
    fatherCitizenNumber?: string;
    motherName?: string;
    motherCitizenNumber?: string;
    phone?: string;
    dob: string;
    gender?: string;
    genderLabel?: string;
    bloodGroup?: string;
    bloodGroupLabel?: string;
    weight?: number;
    weightUnit?: string;
    country?: string;
    countryLabel?: string;
    province?: string;
    provinceLabel?: string;
    district?: string;
    districtLabel?: string;
    city?: string;
    cityLabel?: string;
    primaryPayor?: string;
    primaryPayorLabel?: string;
    secondaryPayor?: string;
    secondaryPayorLabel?: string;
    isPremature?: boolean;
    apgarScoresKnown?: boolean;
    apgar1min?: number;
    apgar5min?: number;
    isBirthLocationKnown?: boolean;
    patientStatus?: string;
    syncVersion?: number;
    isDeleted?: boolean;
    createdAt: string;
    updatedAt: string;
}

/** Patient list row */
export interface RawPatientListItem extends RawPatient {
    casesCount?: number;
    lastDoctor?: { _id: string; name: string } | null;
}

/** Patient detail (patient + its cases) */
export interface RawPatientWithCases extends RawPatient {
    cases?: RawCase[];
}

export interface RawAbnormality {
    abnormality: string;
    abnormalityGroup?: string;
    abnormalityGroupLabel?: string;
    name: string;
}

/** A picked diagnosis or procedure; subsection and category are its LOV parents. */
export interface RawPickedItem {
    code: string;
    name: string;
    isPrimary?: boolean;
    subsection?: string;
    category?: string;
}

export interface RawStep4 {
    selectedChromosomal?: string[];
    selectedChromosomalLabels?: string[];
    noChromosomalAbnormality?: boolean;
    otherChromosomalSelected?: boolean;
    otherChromosomalText?: string;
    selectedSyndromes?: string[];
    selectedSyndromesLabels?: string[];
    noSyndromicAbnormality?: boolean;
    otherSyndromeSelected?: boolean;
    otherSyndromeText?: string;
}

export interface RawStep5 {
    hospitalName?: string;
    admissionDate?: string;
    admittedFrom?: string;
    admittedFromLabel?: string;
    surgeryDate?: string;
    heightCm?: number;
    weightKg?: number;
    primaryPayor?: string;
    primaryPayorLabel?: string;
    secondaryPayor?: string;
    secondaryPayorLabel?: string;
}

export interface RawStep9 {
    proSpecificFactor?: string[];
    proSpecificFactorLabels?: string[];
    proSpecificFactorComments?: string;
}

export interface RawStep10 {
    procedureLocation?: string;
    procedureLocationLabel?: string;
    operationStatus?: string;
    operationStatusLabel?: string;
    operationType?: string;
    operationTypeLabel?: string;
    primarySurgeon?: string;
    secondarySurgeon?: string;
    pLocTransDt?: string;
    inductionDt?: string;
    orEntryTime?: string;
    skinIncisionStart?: string;
    skinClosure?: string;
    orExitTime?: string;
    extendedThroughMidnight?: boolean;
    endotrachealIntubation?: boolean;
    intubationTime?: string;
    extubatedInOP?: boolean;
    reIntubated?: boolean;
    reoperationWithinAdmission?: string;
    reoperationWithinAdmissionLabel?: string;
    priorCtOps?: number;
    priorCpbOps?: number;
    pvrMeasured?: boolean;
    cerebralNirs?: boolean;
    somaticNirs?: boolean;
    cpbBloodPrime?: boolean;
    cpbTime?: number;
    crossClampTimeCpb?: number;
    crossClampTimeNoCpb?: number;
    circulatoryArrestTime?: number;
    scpTime?: number;
    ultrafiltration?: string;
    ultrafiltrationLabel?: string;
    [key: string]: unknown;
}

export interface RawStep11 {
    hematocritFirst?: number;
    hematocritLast?: number;
    transfusionUsage?: boolean;
    transfusionDuringProc?: boolean;
    transfusionWithin24h?: boolean;
    transfusionAfter24h?: boolean;
    autologousTransfusion?: boolean;
    cellSaverReinfused?: boolean;
    antifibrinolyticsIntraOp?: boolean;
    procoagulantsIntraOp?: boolean;
    pocCoagulationTesting?: boolean;
    /** bp<During|Within|After><Product>: units given */
    [key: string]: unknown;
}

export interface RawStep13 {
    anesPresent?: boolean;
    primAnesName?: string;
    secAnes?: boolean;
    secAnesName?: string;
    felRes?: boolean;
    felResName?: string;
    crna?: boolean;
    crnaName?: string;
    preopMedCat?: string[];
    preopMedCatLabels?: string[];
    preopSed?: boolean;
    preopO2Sat?: number;
    artLine?: boolean;
    percCentPress?: boolean;
    cutdown?: boolean;
    cvpPlaced?: boolean;
    ultraGuide?: string;
    ultraGuideLabel?: string;
    neuroMonitor?: boolean;
    tee?: boolean;
    icuTypeVent?: boolean;
    lowIntraopTemp?: number;
    airwaySite?: string;
    airwaySiteLabel?: string;
    airwaySizeLma?: string;
    airwaySizeLmaLabel?: string;
    airwaySizeIntub?: string;
    airwaySizeIntubLabel?: string;
    cuffed?: boolean;
    intraopPharm?: string[];
    intraopPharmLabels?: string[];
    pacuPharm?: string[];
    pacuPharmLabels?: string[];
    pacuDisposition?: string[];
    pacuDispositionLabels?: string[];
    anesAdverseEvents?: string[];
    anesAdverseEventsLabels?: string[];
    pacuDemise?: boolean;
    [key: string]: unknown;
}

export interface RawComplication {
    complication: string;
    name: string;
    complicationGroup?: string;
    complicationGroupLabel?: string;
    date?: string;
    notes?: string;
}

export interface RawStep14 {
    pacuArrivalDt?: string;
    pacuFiO2?: number;
    pacuMechSupport?: string;
    pacuMechSupportLabel?: string;
    pacuPulseOx?: number;
    pacuLabs?: Partial<Record<'ph' | 'pco2' | 'po2' | 'bicarb' | 'baseExcess' | 'lactate' | 'hematocrit' | 'temperature', number>>;
    pacuTempSite?: string;
    pacuTempSiteLabel?: string;
    pacuPacemaker?: boolean;
    pacuPacemakerSite?: string;
    pacuPacemakerSiteLabel?: string;
    pacuPacemakerType?: string;
    pacuPacemakerTypeLabel?: string;
    selectedComplications?: RawComplication[];
    noComplications?: boolean;
}

export interface RawStep15 {
    dischargeDate?: string;
    dischargeStatus?: string;
    dischargeStatusLabel?: string;
    dischargeLocation?: string;
    dischargeLocationLabel?: string;
    vadDischargeStatus?: string;
    vadDischargeStatusLabel?: string;
    databaseDischargeDate?: string;
    databaseDischargeStatus?: string;
    readmission30Day?: boolean;
    readmissionDate?: string;
    readmissionReason?: string;
    status30Days?: string;
    verificationMethod?: string;
    verificationMethodLabel?: string;
}

export interface RawFollowup {
    _id: string;
    caseId: string;
    patientId: string;
    followupDate?: string;
    patientStatus?: string;
    causeOfDeath?: string;
    readmissionRequested?: boolean;
    readmissionDate?: string | null;
    readmissionReason?: string;
    notes?: string;
    conductedBy?: RawUserRef;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface RawHistoryEntry {
    _id: string;
    type: string;
    step: number;
    status: string;
    steps: number[];
    user: { _id: string; name: string };
    role: string;
    roleLabel: string;
    at: string;
}

export interface RawCase {
    _id: string;
    primarySurgeonId?: RawUserRef;
    createdByUserId?: RawUserRef;
    updatedByUserId?: RawUserRef;
    hospitalId?: RawHospitalRef;
    status?: string;
    statusLabel?: string;
    teamId?: { _id: string; name: string } | string | null;
    patientId?: RawPatient;
    patientLocalId?: string;
    patientCitizenNo?: string;
    patientMrn?: string;
    localId?: string;
    caseId?: string;
    /** last submitted step (12, 13, 15, 16) - set by the server */
    submittedStep?: number;
    /** submissions and corrections, names read live */
    history?: RawHistoryEntry[];
    people?: { _id: string; name: string; roles: string[] }[];
    step3Abnormalities?: { selectedAbnormalities?: RawAbnormality[]; noAbnormality?: boolean };
    step4ChromosomalSyndromes?: RawStep4;
    step5HospitalAdmission?: RawStep5;
    step6PreOpMeds?: { selectedPreOpFactors?: string[]; selectedPreOpFactorsLabels?: string[] };
    step7Diagnosis?: { selectedDiagnoses?: RawPickedItem[] };
    step8Procedures?: { selectedProcedures?: RawPickedItem[] };
    step9ProSpecificFactor?: RawStep9;
    step10OperativeData?: RawStep10;
    step11BloodProducts?: RawStep11;
    step13Anesthesia?: RawStep13;
    step14Complications?: RawStep14;
    step15Discharge?: RawStep15;
    followups?: RawFollowup[];
    syncVersion?: number;
    lastModifiedAt?: string;
    isDeleted?: boolean;
    createdAt?: string;
    updatedAt?: string;
}
