import { FixedChoiceListbox } from "@/components/forms/FixedChoiceListbox";
import { NativeChoiceControl } from "@/components/forms/NativeChoiceControl";
import { formControlClass } from "@/components/forms/controlStyles";
import { quickEducationTopics, standardHygieneGoal, type PeriodontalRationale } from "@/lib/templates/hygieneQuickOptions";

const inputClass = `mt-1 ${formControlClass()}`;

export function FlossingGoalCheckbox({ goal, onChange }: {
  goal: string;
  onChange: (goal: string) => void;
}) {
  const lines = goal.split("\n");
  const isStandardGoal = (line: string) => line.trim() === standardHygieneGoal;
  return (
    <NativeChoiceControl
      type="checkbox"
      className="min-h-11"
      checked={lines.some(isStandardGoal)}
      onChange={(checked) => onChange(checked
        ? [goal, standardHygieneGoal].filter(Boolean).join("\n")
        : lines.filter((line) => !isStandardGoal(line)).join("\n"))}
    >
      {standardHygieneGoal}
    </NativeChoiceControl>
  );
}

export function EducationTopicShortcuts({ topics, onChange }: {
  topics: string[];
  onChange: (topics: string[]) => void;
}) {
  return (
    <div className="grid gap-2">
      {quickEducationTopics.map((topic) => (
        <NativeChoiceControl key={topic} type="checkbox" checked={topics.includes(topic)}
          className="min-h-11"
          onChange={(checked) => onChange(checked
            ? [...topics, topic] : topics.filter((selected) => selected !== topic))}>
          {topic}
        </NativeChoiceControl>
      ))}
    </div>
  );
}

export function PeriodontalRationaleControl({ value, onChange }: {
  value: PeriodontalRationale;
  onChange: (value: PeriodontalRationale) => void;
}) {
  const measurements = [
    ["cal", "Clinical attachment loss (mm or range)"],
    ["probingDepth", "Maximum probing depth (mm)"],
    ["teethLost", "Teeth lost due to periodontitis"],
    ["bopUnder", "Bleeding on probing under (%)"],
  ] as const;
  return (
    <div className="mt-2 grid gap-2">
      <h4 className="text-sm font-semibold">Periodontal rationale (optional)</h4>
      <NativeChoiceControl type="checkbox" className="min-h-11 justify-self-start" checked={value.enabled}
        onChange={(enabled) => onChange({ ...value, enabled })}>
        Include rationale in note
      </NativeChoiceControl>
      {value.enabled && <div className="grid min-w-0 gap-3 md:grid-cols-2">
        {measurements.map(([key, label]) => (
          <label key={key} className="grid gap-1 text-sm font-medium">{label}
            <input className={inputClass} type={key === "cal" ? "text" : "number"}
              min={0} max={key === "bopUnder" ? 100 : undefined} step={key === "teethLost" ? 1 : "any"}
              value={value[key]} onChange={(event) => {
                if (event.target.validity.valid) onChange({ ...value, [key]: event.target.value });
              }} />
          </label>
        ))}
        {([["smoking", "Smoking status", ["Non-smoker", "Smoker", "Former smoker", "Unknown"]],
           ["diabetes", "Diabetes status", ["No diabetes", "Diabetes", "Unknown"]]] as const).map(([key, label, choices]) => (
          <FixedChoiceListbox key={key} id={`rationale-${key}`} label={label} value={value[key]}
            options={[{ value: "", label: "Not documented" }, ...choices.map((entry) => ({ value: entry, label: entry }))]}
            onChange={(entry) => onChange({ ...value, [key]: entry })} />
        ))}
      </div>}
    </div>
  );
}
