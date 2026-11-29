export const stainHabitChoices = ["Drinking tea often", "Drinking coffee often", "Smoking often"] as const;
export const bandingStatement = "Localized banding on mandibular anterior teeth";
export const homeCareKnowledgeStatement = "Patient presents with potential for enhanced knowledge about at-home oral care";
export const quickEducationTopics = [
  "Discussed and demonstrated interproximal brush technique and reviewed its benefits",
  "Discussed causes of dentinal hypersensitivity, management with over-the-counter products such as Sensodyne, the importance of not rinsing it off, and the benefits of fluoride for remineralization and sensitivity reduction",
] as const;
export const interdentalBrushGoal =
  "Patient will start using interdental brushes at least every other day by the next hygiene appointment.";
export const standardHygieneGoal =
  "Patient will start flossing at least 1-2 times a week, implement bass brushing by the next hygiene appointment.";

export function restoreHygieneGoal(goal: string) {
  return goal === standardHygieneGoal.replace(/^Patient /, "Pt ") ? standardHygieneGoal : goal;
}
export const supplementalCariesChoices = [
  "Inadequate home care", "Symptomatically driven dental visits", "Crowding",
  "Frequent acidic or sugary drinks",
] as const;

export function emptyPeriodontalRationale() {
  return { enabled: false, cal: "", probingDepth: "", teethLost: "", bopUnder: "", smoking: "", diabetes: "" };
}
export type PeriodontalRationale = ReturnType<typeof emptyPeriodontalRationale>;

export const hveStatement = "HVE was used for all aerosol-producing procedures.";

export function periodontalRationaleLine(value: PeriodontalRationale): string {
  if (!value.enabled) return "";
  const details = [
    value.cal.trim() && `CAL ${value.cal.trim()} mm`,
    value.probingDepth && `probing depth up to ${value.probingDepth} mm`,
    value.teethLost && `${value.teethLost} ${value.teethLost === "1" ? "tooth" : "teeth"} lost due to periodontitis`,
    value.bopUnder && `BOP under ${value.bopUnder}%`,
    value.smoking && `smoking status: ${value.smoking.toLowerCase()}`,
    value.diabetes && `diabetes status: ${value.diabetes.toLowerCase()}`,
  ].filter(Boolean);
  return details.length ? `Periodontal rationale: ${details.join(", ")}.` : "";
}
