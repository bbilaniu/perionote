import {
  choiceLabel,
  isPeriodontalStatusCompatibleWithContext,
  periodontalExtentChoices,
  type PeriodontalClassification,
  type PeriodontalStatus,
} from "@/lib/templates/periodontalClassification";

function diagnosisLine(diagnosis: string, status: PeriodontalStatus): string {
  switch (status) {
    case "active":
      return `Periodontal diagnosis and status: Active ${diagnosis}.`;
    case "stable":
      return `Periodontal diagnosis and status: Stable ${diagnosis}.`;
    case "remission-control":
      return `Periodontal diagnosis and status: ${diagnosis} (in remission/control).`;
    case "unstable-recurrent":
      return `Periodontal diagnosis and status: ${diagnosis} (unstable/recurrent).`;
    default:
      return `Periodontal diagnosis: ${diagnosis}.`;
  }
}

function commentLine(label: string, value: string): string {
  const text = value.trim();
  if (!text) return "";
  return `${label}: ${text}${/[.!?]$/.test(text) ? "" : "."}`;
}

export function formatPeriodontalClassification(
  classification: PeriodontalClassification,
  statusCommentLabel = "Periodontal status comment",
): string[] {
  if (classification.diagnosis === "other") return ["Periodontal diagnosis: Other periodontal condition."];
  if (classification.diagnosis !== "periodontitis") return [];

  const { extent, stage, grade, gingivalHealth } = classification;
  const diagnosis = [
    [extent && choiceLabel(periodontalExtentChoices, extent), "periodontitis"]
      .filter(Boolean).join(" ").toLocaleUpperCase("en-CA"),
    stage && `Stage ${stage}`,
    grade && `Grade ${grade}`,
  ].filter(Boolean).join(", ");
  const status = isPeriodontalStatusCompatibleWithContext(
    classification.status, gingivalHealth.context, Boolean(gingivalHealth.context),
  ) ? classification.status : "";

  return [
    diagnosisLine(diagnosis, status),
    stage && commentLine("Stage override", classification.stageOverrideReason),
    grade && commentLine("Grade override", classification.gradeOverrideReason),
    status && commentLine(statusCommentLabel, classification.statusComment),
  ].filter(Boolean);
}
