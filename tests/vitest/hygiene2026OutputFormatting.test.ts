import { describe, expect, it } from "vitest";
import { createEmptyAdultHygiene2026Form } from "@/lib/templates/adultHygiene2026";
import {
  buildAdolescentHygiene2026Summary,
  createEmptyAdolescentHygiene2026Form,
} from "@/lib/templates/adolescentHygiene2026";
import { buildAdultHygiene2026Summary } from "@/lib/templates/summary/buildAdultHygiene2026Summary";

describe.each([
  {
    template: "Adult",
    createForm: createEmptyAdultHygiene2026Form,
    buildSummary: buildAdultHygiene2026Summary,
  },
  {
    template: "Adolescent",
    createForm: createEmptyAdolescentHygiene2026Form,
    buildSummary: buildAdolescentHygiene2026Summary,
  },
])("2026 $template output formatting", ({ createForm, buildSummary }) => {
  it("combines the selected status with stage and grade while keeping supporting details on their own lines", () => {
    const form = createForm();
    Object.assign(form.periodontalClassification, {
      diagnosis: "periodontitis", stage: "I", grade: "B", status: "stable",
    });
    Object.assign(form.periodontalRationale, { enabled: true, cal: "2", probingDepth: "3" });
    expect(buildSummary(form)).toBe(`Periodontal Diagnosis
  Periodontal diagnosis and status: Stable PERIODONTITIS, Stage I, Grade B.
  Periodontal rationale: CAL 2 mm, probing depth up to 3 mm.`);

    form.periodontalClassification.status = "unstable-recurrent";
    form.periodontalClassification.statusComment = "Synthetic review comment.";
    expect(buildSummary(form)).toBe(`Periodontal Diagnosis
  Periodontal diagnosis and status: PERIODONTITIS, Stage I, Grade B (unstable/recurrent).
  Perio status comment: Synthetic review comment.
  Periodontal rationale: CAL 2 mm, probing depth up to 3 mm.`);
  });

  it("keeps supplemental factors separate from the assessment and documents only selected rationale", () => {
    const form = createForm();
    form.supplementalCariesFactors = ["Crowding", "Inadequate home care"];
    expect(buildSummary(form)).toBe("Caries Risk\n  Additional caries factors (unscored): Crowding; Inadequate home care.");
    form.cambra123Assessment.completionStatus = "complete";
    expect(buildSummary(form)).toContain("score: 0");
    form.periodontalClassification.diagnosis = "periodontitis";
    form.periodontalClassification.status = "active";
    form.periodontalRationale.enabled = true;
    expect(buildSummary(form)).toContain("Periodontal diagnosis and status: Active PERIODONTITIS.");
    expect(buildSummary(form)).not.toContain("Periodontal rationale:");
    Object.assign(form.periodontalRationale, { cal: "2–3", teethLost: "0", diabetes: "No diabetes" });
    form.periodontalClassification.status = "stable";
    expect(buildSummary(form)).toContain("Periodontal diagnosis and status: Stable PERIODONTITIS.");
    expect(buildSummary(form)).toContain("Periodontal rationale: CAL 2–3 mm, 0 teeth lost due to periodontitis, diabetes status: no diabetes.");
    form.periodontalRationale.enabled = false;
    expect(buildSummary(form)).not.toContain("Periodontal rationale:");
  });

  it("groups occlusion and appliance history with indented paragraphs in each output", () => {
    const form = createForm();
    Object.assign(form, {
      oralHabits: "Synthetic clenching history",
      rightMolarOcclusion: "Class I",
      leftMolarOcclusion: "Class I",
      skeletalOcclusion: "Class I",
      overjetMm: "2",
      overbitePercent: "30",
      overbiteMm: "3",
      additionalOcclusalFindings: [
        { id: "synthetic-crossbite", finding: "Crossbite", locations: ["Posterior", "Left"] },
      ],
      cpapStatus: "no",
      occlusalSplintStatus: "yes",
      occlusalSplintUseStatus: "yes",
      orthodonticHistoryStatus: "yes",
      retainerStatus: "fixed",
      removableDenturesStatus: "no",
      improvementRequest: "Synthetic request to discuss whitening",
      recareAdditionalComments: "Synthetic recare comment",
      additionalNotes: "Synthetic demonstration data only",
    });
    const complete = `Oral Habits
  Oral habits: Synthetic clenching history.

Occlusion:
  Molar occlusion—right: Class I.
  Molar occlusion—left: Class I.
  Skeletal occlusion: Class I.
  Overjet: 2 mm.
  Overbite: 30%; 3 mm.
  Additional occlusal findings: Crossbite (location: Posterior, Left).

Appliances and Relevant History
  CPAP: No.
  Occlusal splint (night guard): Yes; uses.
  Orthodontic history: Yes.
  Retainers: Fixed.
  Partial/complete removable dentures: No.

  Patient-requested smile or dental improvements: Synthetic request to discuss whitening.

  Additional recare comments: Synthetic recare comment.
  Additional Notes: Synthetic demonstration data only.`;

    expect(buildSummary(form)).toBe(complete);
    expect(buildSummary(form, { output: "recare" })).toBe(
      complete.replace("\n  Additional Notes: Synthetic demonstration data only.", ""),
    );
    expect(buildSummary(form, { output: "hygiene" })).toBe(`Appliances and Relevant History
  Occlusal splint (night guard): Yes; uses.
  Orthodontic history: Yes.
  Retainers: Fixed.

  Additional Notes: Synthetic demonstration data only.`);
  });

  it("omits empty headings and gaps when only one history paragraph is documented", () => {
    const form = createForm();
    form.oralHabits = "Synthetic habit";
    expect(buildSummary(form)).toBe("Oral Habits\n  Oral habits: Synthetic habit.");

    form.improvementRequest = "Synthetic request";
    expect(buildSummary(form)).toBe(`Oral Habits
  Oral habits: Synthetic habit.

Appliances and Relevant History
  Patient-requested smile or dental improvements: Synthetic request.`);
    expect(buildSummary(form, { output: "hygiene" })).toBe("");

    form.oralHabits = "";
    form.improvementRequest = "";
    form.additionalNotes = "Synthetic notes";
    expect(buildSummary(form)).toBe(`Appliances and Relevant History
  Additional Notes: Synthetic notes.`);
    expect(buildSummary(form, { output: "recare" })).toBe("");
  });

  it("nests listed occlusal findings and indents multiline notes without trailing spaces", () => {
    const form = createForm();
    form.rightMolarOcclusionNotApplicable = true;
    form.overjetMm = "0";
    form.listAdditionalOcclusalFindings = true;
    form.additionalOcclusalFindings = [
      { id: "synthetic-spacing", finding: "Spacing", locations: ["Anterior"] },
      { id: "synthetic-crowding", finding: "Crowding", locations: [] },
    ];
    form.recareAdditionalComments = "Synthetic first comment\nSynthetic continuation";
    form.additionalNotes = "Synthetic note";

    expect(buildSummary(form)).toBe(`Occlusion:
  Molar occlusion—right: N/A.
  Overjet: 0 mm.
  Additional occlusal findings:
    - Spacing (location: Anterior).
    - Crowding.

Appliances and Relevant History
  Additional recare comments: Synthetic first comment
  Synthetic continuation.
  Additional Notes: Synthetic note.`);
  });

  it("groups PPE, HVE, vitals, caries risk, habits, education, goals, and follow-up", () => {
    const form = createForm();
    Object.assign(form, {
      class5IndicatorStatus: "yes",
      mieleCodes: "SYNTH-STERI-2026",
      ppeStatementApplies: true,
      hveStatementApplies: true,
      consentPatient: true,
      medicalHistoryReview: "Synthetic history reviewed",
      vitalsReadings: [
        { systolic: "120", diastolic: "80", heartRate: "70", time: "09:00" },
        { systolic: "124", diastolic: "82", heartRate: "74", time: "09:02" },
      ],
      oralHygieneCompliance: "Fair",
      oralHygieneComplianceComment: "Synthetic compliance context",
      flossingFrequency: "Flossing 1x/day",
      brushingFrequency: "Brushing 2x/day",
      homeCareInstructionReviewed: true,
      standardOheStatementApplies: true,
      hygieneGoal: "Synthetic home-care goal",
      recallInterval: "6-month recall",
      dentalNextVisit: "Synthetic dental follow-up",
      hygieneInterval: "4-month scale",
      nextVisit: "Synthetic hygiene follow-up",
    });
    form.cambra123Assessment = {
      ...form.cambra123Assessment,
      completionStatus: "complete",
      yesItemIds: ["protective.fluoridated-water", "risk.heavy-plaque"],
      finalRiskLevel: "Moderate",
    };

    expect(buildSummary(form)).toBe(`Sterilization and PPE
  Checked Cl 5 Indicators on all cassettes used for procedure as well as indicators on bagged instruments: Yes.
  Sterilization Codes Scanned: SYNTH-STERI-2026
  ALL PROPER PPE WAS WORN DURING APPT AS PER AHS AND CRDHA GUIDELINES
  HVE was used for all aerosol-producing procedures.

Consent and Medical History
  Informed verbal consent given by PATIENT for treatment today.
  Medical history reviewed: Synthetic history reviewed.

  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm (at 09:00)
  Vitals reading 2: BP: 124/82 mmHg, HR: 74 bpm (at 09:02)
  Average BP: 122/81 mmHg, HR: 72 bpm

Caries Risk
  Caries risk category: Moderate.
    CAMBRA123 2021, ages 6–adult, score: 1 (Column 1: -1; Column 2: +2; Column 3: +0).
    Protective factors — Yes: Fluoridated water.
    Biological/environmental risk factors — Yes: Heavy plaque on the teeth.
    Disease indicators — Yes: None.

Oral Hygiene Habits
  Oral hygiene compliance: Fair.
  Oral hygiene compliance comment: Synthetic compliance context.
  Patient reports the following current habits: Flossing 1x/day; Brushing 2x/day.

Home Care Instruction
  Home care instruction: STRESSED THE IMPORTANCE OF HOMECARE- IDEALLY FLOSSING AT LEAST 1XDAY AND BRUSHING MINIMUM 2XDAY

Oral Hygiene Education
  Patient's diagnoses and risk factors were explained to them. OHE on etiology of periodontitis and caries; and their risk factors. Demonstration of bass brushing, c-shape flossing technique. Reviewed benefits of Prevident 5000 or Opti-Rinse 0.05%.

Hygiene Goal
  - Hygiene goal: Synthetic home-care goal.

Dentist Follow-up
  Recommended dentist recall interval: 6-month dentist recall.
  Next Dentist Visit: Synthetic dental follow-up.

Hygiene Follow-up
  Recommended Hygiene Interval: 4-month hygiene re-care.
  Next Hygiene Visit: Synthetic hygiene follow-up.`);
  });

  describe.each(["complete", "hygiene", "recare"] as const)("%s note", (output) => {
    it("includes checked PPE and HVE independently, even without codes", () => {
      const form = createForm();
      form.ppeStatementApplies = true;
      form.medicalHistoryReview = "Synthetic review";
      const heading = "Sterilization and PPE";
      const ppe = "  ALL PROPER PPE WAS WORN DURING APPT AS PER AHS AND CRDHA GUIDELINES";
      const hve = "  HVE was used for all aerosol-producing procedures.";
      const history = "Consent and Medical History\n  Medical history reviewed: Synthetic review.";

      expect(buildSummary(form, { output })).toBe(
        `${heading}\n${ppe}\n\n${history}`,
      );
      form.hveStatementApplies = true;
      expect(buildSummary(form, { output })).toBe(
        `${heading}\n${ppe}\n${hve}\n\n${history}`,
      );
      form.ppeStatementApplies = false;
      expect(buildSummary(form, { output })).toBe(
        `${heading}\n${hve}\n\n${history}`,
      );
      form.hveStatementApplies = false;
      expect(buildSummary(form, { output })).toBe(history);
    });

    it("omits an untouched assessment and makes no empty-note assertions", () => {
      const form = createForm();
      form.cambra123Assessment.notes = "  ";
      expect(buildSummary(form, { output })).toBe("");
    });

    it.each(["not-started", "in-progress"] as const)(
      "marks a filled %s assessment incomplete without a score or inferred category",
      (completionStatus) => {
        const form = createForm();
        form.cambra123Assessment = {
          ...form.cambra123Assessment,
          completionStatus,
          yesItemIds: ["risk.heavy-plaque"],
          notes: "Synthetic review pending",
        };
        expect(buildSummary(form, { output })).toBe(`Caries Risk
  Caries risk category: Not documented.
    CAMBRA123 2021, ages 6–adult: Incomplete.
    Biological/environmental risk factors — Yes: Heavy plaque on the teeth.
    CAMBRA123 notes: Synthetic review pending.`);
      },
    );

    it("retains a documented category and notes on an incomplete assessment", () => {
      const form = createForm();
      form.cambra123Assessment = {
        ...form.cambra123Assessment,
        completionStatus: "in-progress",
        finalRiskLevel: "High",
        notes: "Synthetic assessment awaiting completion",
      };
      expect(buildSummary(form, { output })).toBe(`Caries Risk
  Caries risk category: High.
    CAMBRA123 2021, ages 6–adult: Incomplete.
    CAMBRA123 notes: Synthetic assessment awaiting completion.`);
    });

    it("distinguishes an explicitly completed all-No assessment from an untouched one", () => {
      const form = createForm();
      form.cambra123Assessment.completionStatus = "complete";
      expect(buildSummary(form, { output })).toBe(`Caries Risk
  Caries risk category: Not documented.
    CAMBRA123 2021, ages 6–adult, score: 0 (Column 1: 0; Column 2: +0; Column 3: +0).
    Protective factors — Yes: None.
    Biological/environmental risk factors — Yes: None.
    Disease indicators — Yes: None.`);
    });

    it("separates vitals from history without adding leading or empty paragraphs", () => {
      const form = createForm();
      form.medicalHistoryReview = "Synthetic review";
      form.premedicationStatus = "not-required";
      form.vitalsReadings = [{ systolic: "", diastolic: "", heartRate: "", time: "" }];
      expect(buildSummary(form, { output })).toBe(
        "Consent and Medical History\n  Medical history reviewed: Synthetic review.\n  Premedication Required: No.",
      );
      form.vitalsReadings = [{ systolic: "120", diastolic: "80", heartRate: "70", time: "" }];
      expect(buildSummary(form, { output })).toBe(
        `Consent and Medical History
  Medical history reviewed: Synthetic review.
  Premedication Required: No.

  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm`,
      );
      form.premedicationStatus = "required";
      expect(buildSummary(form, { output })).toBe(
        `Consent and Medical History
  Medical history reviewed: Synthetic review.
  Premedication Required: Yes.

  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm`,
      );
      form.premedicationDetails = "Synthetic premedication details";
      expect(buildSummary(form, { output })).toBe(
        `Consent and Medical History
  Medical history reviewed: Synthetic review.
  Premedication Required: Yes—Synthetic premedication details.

  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm`,
      );
      form.medicalHistoryReview = "";
      expect(buildSummary(form, { output })).toBe(
        "Consent and Medical History\n  Premedication Required: Yes—Synthetic premedication details.\n\n  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm",
      );
      form.premedicationStatus = "not-documented";
      expect(buildSummary(form, { output })).toBe(
        "Consent and Medical History\n  Vitals reading 1: BP: 120/80 mmHg, HR: 70 bpm",
      );
    });
  });

  it("keeps one blank line between remaining hygiene paragraphs when education is omitted", () => {
    const form = createForm();
    form.brushingFrequency = "Brushing 2x/day";
    form.hygieneGoal = "Synthetic goal";
    for (const output of ["complete", "hygiene"] as const) {
      expect(buildSummary(form, { output })).toBe(
        "Oral Hygiene Habits\n  Patient reports the following current habits: Brushing 2x/day.\n\nHygiene Goal\n  - Hygiene goal: Synthetic goal.",
      );
    }
    expect(buildSummary(form, { output: "recare" })).toBe("");
  });

  describe.each(["complete", "hygiene"] as const)("%s hygiene paragraphs", (output) => {
    it.each([
      {
        description: "LF line endings",
        goal: "Synthetic first goal line\nSynthetic second goal line\nSynthetic third goal line",
        expected: "Hygiene Goal\n  - Hygiene goal: Synthetic first goal line\n    Synthetic second goal line\n    Synthetic third goal line.",
      },
      {
        description: "CRLF line endings",
        goal: "Synthetic first goal line\r\nSynthetic second goal line\r\nSynthetic third goal line",
        expected: "Hygiene Goal\n  - Hygiene goal: Synthetic first goal line\n    Synthetic second goal line\n    Synthetic third goal line.",
      },
      {
        description: "blank lines and existing punctuation",
        goal: "  Synthetic first goal line\n\nSynthetic second goal line\n  \nSynthetic third goal line!  ",
        expected: "Hygiene Goal\n  - Hygiene goal: Synthetic first goal line\n\n    Synthetic second goal line\n\n    Synthetic third goal line!",
      },
    ])("keeps a multiline goal within its bullet with $description", ({ goal, expected }) => {
      const form = createForm();
      form.hygieneGoal = goal;
      form.nextVisit = "Synthetic follow-up";

      expect(buildSummary(form, { output })).toBe(
        `${expected}\n\nHygiene Follow-up\n  Next Hygiene Visit: Synthetic follow-up.`,
      );
      expect(buildSummary(form, { output: "recare" })).toBe("");
    });

    it("aligns periodontal details and all overrides beneath the current condition", () => {
      const form = createForm();
      Object.assign(form.periodontalClassification, {
        diagnosis: "periodontitis",
        extent: "localized",
        stage: "II",
        grade: "B",
        status: "remission-control",
        statusComment: "Synthetic status comment",
        stageOverrideReason: "Synthetic stage reason\nSynthetic continuation",
        gradeOverrideReason: "Synthetic grade reason",
      });
      Object.assign(form.periodontalClassification.gingivalHealth, {
        periodontium: "reduced-treated-periodontitis",
        context: "inflammation-periodontitis-history",
        overrideReason: "Synthetic condition reason",
      });
      expect(buildSummary(form, { output })).toBe(`Periodontal assessment findings:
  - Periodontal support: Reduced support (with a history of treated periodontitis).

Current periodontal condition: GINGIVAL INFLAMMATION - PATIENT WITH HISTORY OF PERIODONTITIS
  Health/Gingivitis override: Synthetic condition reason.
  Periodontal diagnosis and status: LOCALIZED PERIODONTITIS, Stage II, Grade B (in remission/control).
  Stage override: Synthetic stage reason
  Synthetic continuation.
  Grade override: Synthetic grade reason.
  Perio status comment: Synthetic status comment.`);

      form.periodontalClassification.gingivalHealth.context = "";
      form.periodontalClassification.gingivalHealth.periodontium = "";
      expect(buildSummary(form, { output })).toBe(`Periodontal Diagnosis
  Periodontal diagnosis and status: LOCALIZED PERIODONTITIS, Stage II, Grade B (in remission/control).
  Stage override: Synthetic stage reason
  Synthetic continuation.
  Grade override: Synthetic grade reason.
  Perio status comment: Synthetic status comment.`);
      expect(buildSummary(form, { output: "recare" })).toBe("");
    });

    it.each(["", "  \n  "])("omits an empty goal (%j) without leaving a bullet or extra gaps", (goal) => {
      const form = createForm();
      form.homeCareInstructionReviewed = true;
      form.ohiAidsReviewed = ["Synthetic interdental aid"];
      form.diseaseProcessReviewed = true;
      form.hygieneGoal = goal;
      form.nextVisit = "Synthetic follow-up";
      const instruction = `Home Care Instruction
  Home care instruction: STRESSED THE IMPORTANCE OF HOMECARE- IDEALLY FLOSSING AT LEAST 1XDAY AND BRUSHING MINIMUM 2XDAY`;
      const education = "Oral Hygiene Education\n  OH Aids Reviewed/Recommended: Synthetic interdental aid\n  REVIEWED DISEASE PROCESS WITH PATIENT TODAY";
      const followUp = "Hygiene Follow-up\n  Next Hygiene Visit: Synthetic follow-up.";
      expect(buildSummary(form, { output })).toBe(`${instruction}\n\n${education}\n\n${followUp}`);

      form.homeCareInstructionReviewed = false;
      expect(buildSummary(form, { output })).toBe(`${education}\n\n${followUp}`);
      form.ohiAidsReviewed = [];
      form.diseaseProcessReviewed = false;
      form.homeCareInstructionReviewed = true;
      expect(buildSummary(form, { output })).toBe(`${instruction}\n\n${followUp}`);
      form.homeCareInstructionReviewed = false;
      expect(buildSummary(form, { output })).toBe(followUp);
      form.nextVisit = "";
      expect(buildSummary(form, { output })).toBe("");
    });

    it("separates treatment and anesthesia and omits gaps when either is absent", () => {
      const form = createForm();
      form.treatmentCompleted = [{
        id: "synthetic-scaling",
        treatmentType: "Synthetic scaling",
        toothAreas: ["Q2", "Q3"],
      }];
      form.localAnesthesiaNoContraindication = true;
      const treatment = "Treatment Completed\n  Treatment completed today: Synthetic scaling — Q2, Q3";
      const anesthesia = "Local Anesthesia\n  Local anesthetic administered: No C/I to LA";
      expect(buildSummary(form, { output })).toBe(`${treatment}\n\n${anesthesia}`);
      expect(buildSummary(form, { output: "recare" })).toBe("");

      form.localAnesthesiaNoContraindication = false;
      expect(buildSummary(form, { output })).toBe(treatment);
      form.localAnesthesiaNoContraindication = true;
      form.treatmentCompleted = [];
      expect(buildSummary(form, { output })).toBe(anesthesia);
      form.localAnesthesiaNoContraindication = false;
      expect(buildSummary(form, { output })).toBe("");
    });
  });
});
