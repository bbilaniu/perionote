import {
  createEmptyOralHygieneMethods,
  type OralHygieneMethods,
} from "@/lib/templates/oralHygieneMethods";
import {
  syncDerivedOheTreatmentDetails,
  syncRadiographTreatmentEntries,
  type AdultHygieneTreatmentCompletedEntry,
} from "@/lib/templates/adultHygieneTreatment";
import {
  createEmptyLocalAnesthesiaValue,
  type LocalAnesthesiaEntry,
} from "@/lib/templates/localAnesthesia";
import {
  createEmptyCambra123SixAdultAssessment,
  createEmptyCambra123ZeroToSixAssessment,
  type Cambra123SixAdultAssessment,
  type Cambra123ZeroToSixAssessment,
} from "@/lib/templates/cambra123";

export type ChildDocumentationStatus = "not-documented" | "yes" | "no";
export type ChildExamStatus = "not-assessed" | "wnl" | "findings";
export type ChildRecareHygieneOutput = "combined" | "dentist" | "hygienist";
export type ChildOcclusionAssessment =
  | "terminal-plane"
  | "molar-classification";
export type ChildCambra123Instrument = "" | "0-6" | "6-adult";

export interface ChildRecareHygieneForm extends OralHygieneMethods {
  patientId: string;
  dentist: string;
  rda: string;
  rdh: string;
  /** @deprecated Retained so drafts created before structured consent still restore. */
  consentBy: string;
  consentPatient: boolean;
  consentParent: boolean;
  consentLegalGuardian: boolean;
  consentDetails: string;
  class5IndicatorStatus: ChildDocumentationStatus;
  ppeStatementApplies: boolean;
  hveStatementApplies: boolean;
  mieleCodes: string;
  chiefConcern: string;
  medicalHistory: string;
  premedicationStatus: ChildDocumentationStatus;
  premedicationDetails: string;
  /** Legacy free text, retained without inferring radiographs taken today. */
  radiographs: string;
  radiographsTaken: string[];
  intraoralPhotosStatus: ChildDocumentationStatus;
  intraoralPhotosDetails: string;
  extraoralStatus: ChildExamStatus;
  extraoralFindings: string;
  intraoralStatus: ChildExamStatus;
  intraoralFindings: string;
  oralHabitsStatus: ChildDocumentationStatus;
  oralHabitsDetails: string;
  tmjStatus: ChildExamStatus;
  tmjFindings: string;
  occlusionAssessment: ChildOcclusionAssessment;
  terminalPlane: string;
  molarOcclusion: string;
  skeletalClassification: string;
  overjetMm: string;
  overbitePercent: string;
  doctorComments: string;
  cariesStatus: ChildDocumentationStatus;
  cariesDetails: string;
  cambra123Instrument: ChildCambra123Instrument;
  cambra123ZeroToSixAssessment: Cambra123ZeroToSixAssessment;
  cambra123SixAdultAssessment: Cambra123SixAdultAssessment;
  disclosedStatus: ChildDocumentationStatus;
  plaqueIndex: string;
  calculusStatus: ChildDocumentationStatus;
  calculusLocation: string;
  ohiReviewed: boolean;
  flossingTechnique: string;
  brushingTechnique: string;
  scalingStatus: ChildDocumentationStatus;
  scalingUnits: string;
  polishStatus: ChildDocumentationStatus;
  polishDetails: string;
  fluorideStatus: ChildDocumentationStatus;
  fluorideDetails: string;
  treatmentCompleted: AdultHygieneTreatmentCompletedEntry[];
  localAnesthesiaNoContraindication: boolean;
  localAnesthesiaEntries: LocalAnesthesiaEntry[];
  localAnesthesiaNoAdverseReactions: boolean;
  localAnesthesiaAdequateAchieved: boolean;
  localAnesthesiaNotes: string;
  guardianCommunicationStatus: ChildDocumentationStatus;
  guardianCommunicationDetails: string;
  goalForNextVisit: string;
  clinicalComments: string;
  recallInterval: string;
  hygieneInterval: string;
  nextVisit: string;
  bookedDate: string;
}

export function createEmptyChildRecareHygieneForm(): ChildRecareHygieneForm {
  const localAnesthesia = createEmptyLocalAnesthesiaValue();
  return {
    ...createEmptyOralHygieneMethods(),
    patientId: "",
    dentist: "",
    rda: "",
    rdh: "",
    consentBy: "",
    consentPatient: false,
    consentParent: false,
    consentLegalGuardian: false,
    consentDetails: "",
    class5IndicatorStatus: "not-documented",
    ppeStatementApplies: false,
    hveStatementApplies: false,
    mieleCodes: "",
    chiefConcern: "",
    medicalHistory: "",
    premedicationStatus: "not-documented",
    premedicationDetails: "",
    radiographs: "",
    radiographsTaken: [],
    intraoralPhotosStatus: "not-documented",
    intraoralPhotosDetails: "",
    extraoralStatus: "not-assessed",
    extraoralFindings: "",
    intraoralStatus: "not-assessed",
    intraoralFindings: "",
    oralHabitsStatus: "not-documented",
    oralHabitsDetails: "",
    tmjStatus: "not-assessed",
    tmjFindings: "",
    occlusionAssessment: "terminal-plane",
    terminalPlane: "",
    molarOcclusion: "",
    skeletalClassification: "",
    overjetMm: "",
    overbitePercent: "",
    doctorComments: "",
    cariesStatus: "not-documented",
    cariesDetails: "",
    cambra123Instrument: "",
    cambra123ZeroToSixAssessment:
      createEmptyCambra123ZeroToSixAssessment(),
    cambra123SixAdultAssessment: createEmptyCambra123SixAdultAssessment(),
    disclosedStatus: "not-documented",
    plaqueIndex: "",
    calculusStatus: "not-documented",
    calculusLocation: "",
    ohiReviewed: false,
    flossingTechnique: "",
    brushingTechnique: "",
    scalingStatus: "not-documented",
    scalingUnits: "",
    polishStatus: "not-documented",
    polishDetails: "",
    fluorideStatus: "not-documented",
    fluorideDetails: "",
    treatmentCompleted: [],
    ...localAnesthesia,
    guardianCommunicationStatus: "not-documented",
    guardianCommunicationDetails: "",
    goalForNextVisit: "",
    clinicalComments: "",
    recallInterval: "",
    hygieneInterval: "",
    nextVisit: "",
    bookedDate: "",
  };
}

export function pediatricOheRecap(form: ChildRecareHygieneForm): string {
  return [
    form.ohiReviewed ? "OHI reviewed" : "",
    form.brushingTechnique.trim(),
    form.flossingTechnique.trim(),
  ].filter(Boolean).join("; ");
}

const procedureFields = [
  { kind: "scaling", status: "scalingStatus", detail: "scalingUnits", rowDetail: "quantity" },
  { kind: "polish", status: "polishStatus", detail: "polishDetails", rowDetail: "product" },
  { kind: "fluoride-varnish", status: "fluorideStatus", detail: "fluorideDetails", rowDetail: "product" },
] as const;

function childProcedureKind(entry: AdultHygieneTreatmentCompletedEntry) {
  if (entry.procedureKind === "product-application") return entry.productApplicationType;
  if (entry.procedureKind) return entry.procedureKind;
  // Older completed-care rows can hold just the catalogue label.
  switch (entry.treatmentType.trim().toLowerCase()) {
    case "scaling": return "scaling";
    case "selective polish": return "polish";
    case "fluoride varnish application": return "fluoride-varnish";
    case "emergency exam": return "emergency-exam";
    case "dentist recare exam": return "recare-exam";
    case "dentist np exam": return "np-exam";
  }
}

export function isChildCompletedExam(entry: AdultHygieneTreatmentCompletedEntry): boolean {
  const kind = childProcedureKind(entry);
  return kind === "recare-exam" || kind === "emergency-exam" || kind === "np-exam";
}

function withProcedureDetail(
  entry: AdultHygieneTreatmentCompletedEntry,
  field: "quantity" | "product",
  value: string,
): AdultHygieneTreatmentCompletedEntry {
  if (entry[field] === value) return entry;
  if (entry.procedureKind === "polish" && field === "product") {
    // The general material field can contain free text without catalogue metadata.
    return { ...entry, product: value, productName: undefined, productFlavour: undefined, productContainsFluoride: undefined };
  }
  return { ...entry, [field]: value };
}

export function conflictsWithDeclinedChildCare(
  form: ChildRecareHygieneForm,
  entry: AdultHygieneTreatmentCompletedEntry,
) {
  return procedureFields.some(({ kind, status }) => childProcedureKind(entry) === kind && form[status] === "no");
}

export function withChildCompletedCare(
  form: ChildRecareHygieneForm,
  entries: AdultHygieneTreatmentCompletedEntry[],
): ChildRecareHygieneForm {
  const next = { ...form, treatmentCompleted: entries };
  for (const { kind, status, detail, rowDetail } of procedureFields) {
    const previous = form.treatmentCompleted.find(entry => childProcedureKind(entry) === kind);
    const selected = entries.find(entry => childProcedureKind(entry) === kind);
    if (selected === previous) continue;
    if (selected) {
      next[status] = "yes";
      if (!previous && form[status] === "yes" && form[detail].trim()) {
        // Keep an already documented quantity or material when adding a catalogue preset.
        next.treatmentCompleted = next.treatmentCompleted.map(entry =>
          entry === selected ? withProcedureDetail(entry, rowDetail, form[detail]) : entry);
      } else {
        next[detail] = selected[rowDetail] ?? "";
      }
    } else {
      if (form[status] !== "no") next[status] = "not-documented";
      next[detail] = "";
    }
  }
  return next;
}

export function updateChildRecareField<K extends keyof ChildRecareHygieneForm>(
  form: ChildRecareHygieneForm,
  key: K,
  value: ChildRecareHygieneForm[K],
): ChildRecareHygieneForm {
  const next = { ...form, [key]: value };
  if (key === "ohiReviewed" || key === "brushingTechnique" || key === "flossingTechnique") {
    next.treatmentCompleted = syncDerivedOheTreatmentDetails(form.treatmentCompleted, pediatricOheRecap(next));
  }
  if (key === "calculusStatus" && value !== "yes") next.calculusLocation = "";
  for (const { kind, status, detail, rowDetail } of procedureFields) {
    if (key === status) {
      if (value === "yes") {
        const recorded = form.treatmentCompleted.find(entry => childProcedureKind(entry) === kind);
        if (recorded) next[detail] = recorded[rowDetail] ?? "";
      } else {
        next[detail] = "";
        next.treatmentCompleted = form.treatmentCompleted.filter(entry => childProcedureKind(entry) !== kind);
      }
    }
    if (key === detail) {
      next.treatmentCompleted = form.treatmentCompleted.map(entry =>
        childProcedureKind(entry) === kind ? withProcedureDetail(entry, rowDetail, next[detail]) : entry);
    }
  }
  return next;
}

export function withChildRadiographsTaken(
  form: ChildRecareHygieneForm,
  radiographsTaken: string[],
): ChildRecareHygieneForm {
  return {
    ...form,
    radiographsTaken,
    treatmentCompleted: syncRadiographTreatmentEntries(
      form.treatmentCompleted,
      radiographsTaken,
    ),
  };
}

export function hasRequiredChildRecareHygieneFields(
  form: ChildRecareHygieneForm,
): boolean {
  return Boolean(
    form.patientId.trim() &&
      [form.dentist, form.rdh, form.rda].some((provider) => provider.trim()),
  );
}
