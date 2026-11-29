export const patientChiefConcernSeedValues = [
  ["nothing", "No concerns reported"],
  [
    "periodic-examination-recare",
    "Patient presents for periodic examination/recare",
  ],
  ["sore-gums-brushing-flossing", "Sore gums upon brushing/flossing"],
  [
    "appearance-yellowing-stain",
    "Dissatisfaction with the appearance of teeth due to yellowing/stain",
  ],
  ["food-catches-between-teeth", "Food catches between teeth"],
  ["generalized-dentinal-hypersensitivity", "Patient reports generalized dentinal hypersensitivity related to a history of clenching and previous hard brushing"],
  ["sensitivity-hot-cold", "Sensitivity to hot and cold"],
] as const;

export const patientChiefConcernChoices = patientChiefConcernSeedValues.map(
  ([, label]) => label,
);

export const noPatientChiefConcern = patientChiefConcernChoices[0];

export function normalizeChiefConcern(value: string): string {
  const normalized = value.normalize("NFKC").trim().toLocaleLowerCase("en-CA");
  return normalized === "nothing" || normalized === noPatientChiefConcern.toLocaleLowerCase("en-CA")
    ? noPatientChiefConcern
    : value.trim();
}

export function applyPatientChiefConcernSelectionRules(
  previousValues: string[],
  nextValues: string[],
) {
  const selections = [...new Set(nextValues.map(normalizeChiefConcern))];
  const previouslySelectedNone = previousValues.map(normalizeChiefConcern).includes(noPatientChiefConcern);
  if (selections.includes(noPatientChiefConcern)) {
    if (!previouslySelectedNone) return [noPatientChiefConcern];
    if (selections.length > 1) return selections.filter((value) => value !== noPatientChiefConcern);
  }
  return selections;
}

export function formatPatientChiefConcerns(
  label: string,
  values: string[],
  asList: boolean,
) {
  const cleanValues = values.map(normalizeChiefConcern).filter(Boolean);
  if (cleanValues.length === 0) return "";

  if (asList) {
    return `${label}:\n${cleanValues
      .map((value) => `  - ${value}`)
      .join("\n")}`;
  }

  const inlineValue = cleanValues.join("; ");
  return `${label}: ${/[.!?]$/.test(inlineValue) ? inlineValue : `${inlineValue}.`}`;
}
