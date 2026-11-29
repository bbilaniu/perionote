import { describe, expect, it } from "vitest";
import { getClinicConversionBySourceSlug } from "@/components/clinic-templates/conversionRegistry";
import { isAdultHygieneDraftForm } from "@/components/templates/native/AdultHygiene2026Template";
import { getClinicTemplateBySlug } from "@/lib/clinic-templates/registry";
import { createEmptyAdultHygiene2021Form } from "@/lib/templates/adultHygiene2021";
import { createEmptyAdultHygiene2026Form } from "@/lib/templates/adultHygiene2026";
import { adultHygiene2021Fixture } from "@/lib/templates/fixtures/adultHygiene2021.fixture";
import { adultHygiene2026Fixture } from "@/lib/templates/fixtures/adultHygiene2026.fixture";
import { buildAdultHygiene2021Summary } from "@/lib/templates/summary/buildAdultHygiene2021Summary";
import { buildAdultHygiene2026Summary } from "@/lib/templates/summary/buildAdultHygiene2026Summary";

describe("2026 Adult Hygiene independence", () => {
  it("adds independent EOE and IOE source, form, fixture, and output state", () => {
    const source = getClinicTemplateBySlug("adult-hygiene-2026")?.content;
    const source2021 = getClinicTemplateBySlug("adult-hygiene-2021")?.content;
    expect(source).toContain("Last Recare Date: [AUTO: Last Recall Date]");
    expect(source).toContain("Recommended Recare Interval:");
    expect(source).toContain(
      "Does patient have an occlusal splint (night guard)?",
    );
    expect(source).not.toContain("Does patient have a NightGuard?");
    expect(source2021).toContain("Last Recare Date: [AUTO: Last Recall Date]");
    expect(source2021).toContain("Recommended Recare Interval:");
    expect(source).toContain("EOE:\nExtraoral: [SELECT/INSERT: EOE]");
    expect(source).toContain("IOE:\nIntraoral: [SELECT/INSERT: IOE]");
    expect(source2021).not.toContain(
      "Extraoral: [SELECT/INSERT: EOE]",
    );

    expect(createEmptyAdultHygiene2026Form()).toMatchObject({
      extraoralStatus: "not-assessed",
      structuredExtraoralFindings: [],
      tmjStatus: "not-assessed",
      lymphNodesStatus: "not-assessed",
      masseterStatus: "not-assessed",
      tmjLoadStatus: "not-assessed",
      intraoralStatus: "not-assessed",
      structuredIntraoralFindings: [],
    });

    const summary = buildAdultHygiene2026Summary(adultHygiene2026Fixture);
    expect(summary).toContain(`EOE:
  - TMJ clicking (laterality: Left; status: Asymptomatic; phase: On open).
  Observations: Synthetic extraoral observation.`);
    expect(summary).toContain("  - Masseter palpation: WNL.");
    expect(summary).toContain("Lymph nodes: WNL.");
    expect(summary).toContain("  - TMJ loading test: WNL.");
    expect(summary).toContain(`IOE:
  - Tongue: fissured.
  - Saliva: normal flow.
  Observations: Synthetic intraoral observation.`);
    expect(summary).toContain(
      "Current periodontal condition: GINGIVAL INFLAMMATION - PATIENT WITH HISTORY OF PERIODONTITIS",
    );
    expect(summary).toContain(
      "Periodontal diagnosis and status: LOCALIZED PERIODONTITIS, Stage II, Grade B (in remission/control).",
    );
    expect(summary.match(/Periodontal diagnosis and status:/g)).toHaveLength(1);
  });

  it("lists temporomandibular assessment findings as EOE bullet points", () => {
    const summary = buildAdultHygiene2026Summary({
      ...createEmptyAdultHygiene2026Form(),
      extraoralStatus: "wnl",
      tmjStatus: "wnl",
      masseterStatus: "findings",
      masseterFindings: "Tender on the left",
      tmjLoadStatus: "findings",
      tmjLoadFindings: "Mild discomfort on loading",
    });

    expect(summary).toContain(`EOE: WNL.
TMJ: WNL.
  - Masseter palpation: Tender on the left.
  - TMJ loading test: Mild discomfort on loading.`);
  });

  it("lists repeatable vitals readings and averages valid measurements", () => {
    const summary = buildAdultHygiene2026Summary({
      ...createEmptyAdultHygiene2026Form(),
      vitalsReadings: [
        {
          systolic: "142",
          diastolic: "88",
          heartRate: "78",
          time: "09:05",
        },
        {
          systolic: "136",
          diastolic: "84",
          heartRate: "74",
          time: "",
        },
      ],
    });

    expect(summary).toContain(
      "Vitals reading 1: BP: 142/88 mmHg, HR: 78 bpm (at 09:05)",
    );
    expect(summary).toContain(
      "Vitals reading 2: BP: 136/84 mmHg, HR: 74 bpm",
    );
    expect(summary).toContain("Average BP: 139/86 mmHg, HR: 76 bpm");

    const oneValidReading = buildAdultHygiene2026Summary({
      ...createEmptyAdultHygiene2026Form(),
      vitalsReadings: [
        {
          systolic: "118",
          diastolic: "76",
          heartRate: "72",
          time: "",
        },
        {
          systolic: "not-a-number",
          diastolic: "",
          heartRate: "",
          time: "",
        },
      ],
    });
    expect(oneValidReading).not.toContain("Average BP:");
  });

  it("shows Periodontal diagnosis while a Health or Gingivitis classification is pending", () => {
    for (const diagnosis of ["health", "gingivitis"] as const) {
      const form = createEmptyAdultHygiene2026Form();
      form.periodontalClassification.diagnosis = diagnosis;

      expect(buildAdultHygiene2026Summary(form)).toBe(
        `Periodontal Diagnosis
  Periodontal diagnosis:`,
      );
    }

    const classified = createEmptyAdultHygiene2026Form();
    classified.periodontalClassification.diagnosis = "gingivitis";
    classified.periodontalClassification.extent = "generalized";
    classified.periodontalClassification.gingivalHealth.context =
      "gingivitis-intact";
    expect(buildAdultHygiene2026Summary(classified)).toBe(
      `Periodontal Diagnosis
  Periodontal diagnosis: GENERALIZED GINGIVITIS - INTACT PERIODONTIUM`,
    );

    const periodontitis = createEmptyAdultHygiene2026Form();
    periodontitis.periodontalClassification.diagnosis = "periodontitis";
    periodontitis.periodontalClassification.extent = "molar-incisor";
    periodontitis.periodontalClassification.stage = "III";
    periodontitis.periodontalClassification.grade = "B";
    expect(buildAdultHygiene2026Summary(periodontitis)).toBe(
      `Periodontal Diagnosis
  Periodontal diagnosis: MOLAR/INCISOR PATTERN PERIODONTITIS, Stage III, Grade B.`,
    );
  });

  it("omits stale periodontitis status for a non-periodontitis diagnosis", () => {
    const form = createEmptyAdultHygiene2026Form();
    form.periodontalClassification = {
      ...form.periodontalClassification,
      diagnosis: "gingivitis",
      status: "stable",
      statusComment: "Legacy status that no longer applies",
    };

    const summary = buildAdultHygiene2026Summary(form);
    expect(summary).not.toContain("Periodontal diagnosis and status:");
    expect(summary).not.toContain("Perio status comment:");
  });

  it("composes complete, hygiene, and recare notes from one encounter", () => {
    const complete = buildAdultHygiene2026Summary(adultHygiene2026Fixture, {
      output: "complete",
    });
    const hygiene = buildAdultHygiene2026Summary(adultHygiene2026Fixture, {
      output: "hygiene",
    });
    const recare = buildAdultHygiene2026Summary(adultHygiene2026Fixture, {
      output: "recare",
    });

    for (const summary of [complete, hygiene, recare]) {
      expect(summary).toContain("Last Recare Date: 2026-01-15");
      expect(summary).toContain("Dental Treatment Options Discussed:");
      expect(summary).toContain(
        "Synthetic restorative consultation — 14",
      );
      expect(summary).toContain("Hygiene Treatment Options Discussed:");
      expect(summary).toContain("Synthetic periodontal therapy — Q2, Q3");
      expect(summary).toContain("Combined Treatment Plan:");
      expect(summary).toContain("[Preventive] Hygiene maintenance — full mouth");
      expect(summary).toContain(
        "[Restorative] Synthetic restorative treatment — 14",
      );
    }

    expect(complete).toContain("EOE:");
    expect(complete).toContain("IOE:");
    expect(complete.slice(0, complete.indexOf("IOE:"))).toMatch(/\n\n$/);
    expect(complete).toContain("Radiographs: 2BW; 4PA");
    expect(complete).toContain("Teeth:");
    expect(complete).toContain("Molar occlusion—right: Class I.");
    expect(complete).toContain("CPAP: No.");
    expect(complete).toContain(
      "Occlusal splint (night guard): Yes; uses.",
    );
    expect(
      complete.match(/Occlusal splint \(night guard\):/g),
    ).toHaveLength(1);
    expect(complete).not.toContain("Night guard:");
    expect(complete).toContain("Partial/complete removable dentures: No.");
    expect(complete).toContain(
      "Patient-requested smile or dental improvements: Synthetic request to discuss whitening.",
    );
    expect(complete).toContain("Treatment completed today:");
    expect(complete).toContain(
      "Synthetic desensitizing product application — 14",
    );
    expect(complete).toContain(
      "Local anesthetic administered: No C/I to LA",
    );
    expect(complete).toContain(
      "Rinse — full mouth: Dyclonine 1% rinse 5 ml; duration: 60 seconds",
    );
    expect(complete).toContain("Recommended dentist recall interval: 6-month dentist recall.");
    expect(complete).toContain("Next Dentist Visit: Synthetic restorative treatment.");
    expect(complete).toContain("Next Hygiene Visit: Synthetic hygiene follow-up.");
    expect(complete.match(/Next Dentist Visit:/g)).toHaveLength(1);
    expect(complete.match(/Dentist Date Booked:/g)).toHaveLength(1);
    expect(complete.match(/Next Hygiene Visit:/g)).toHaveLength(1);
    expect(complete.match(/Hygiene Date Booked:/g)).toHaveLength(1);
    const orderedCompleteSections = [
      "Patient Chief Concern:",
      "EOE:",
      "IOE:",
      "Teeth:",
      "Oral habits:",
      "Occlusion:",
      "Appliances and Relevant History",
      "CPAP:",
      "Plaque:",
      "Caries risk category:",
      "Oral hygiene compliance:",
      "Dental Treatment Options Discussed:",
      "Hygiene Treatment Options Discussed:",
      "Combined Treatment Plan:",
      "Treatment completed today:",
      "Recommended dentist recall interval:",
      "Recommended Hygiene Interval:",
    ];
    orderedCompleteSections.reduce((previousIndex, section) => {
      const nextIndex = complete.indexOf(section);
      expect(nextIndex).toBeGreaterThan(previousIndex);
      return nextIndex;
    }, -1);

    expect(hygiene).not.toContain("EOE:");
    expect(hygiene).not.toContain("IOE:");
    expect(hygiene).not.toContain("Teeth:");
    expect(hygiene).not.toContain("Radiographs:");
    expect(hygiene).not.toContain("Molar occlusion—right:");
    expect(hygiene).toContain("Treatment completed today:");
    expect(hygiene).toContain("Local anesthetic administered:");
    expect(hygiene).toContain("Next Hygiene Visit: Synthetic hygiene follow-up.");
    expect(hygiene).not.toContain("Recommended dentist recall interval:");
    expect(hygiene).not.toContain("Next Dentist Visit:");

    expect(recare).toContain("EOE:");
    expect(recare).toContain("IOE:");
    expect(recare.slice(0, recare.indexOf("IOE:"))).toMatch(/\n\n$/);
    expect(recare).toContain("Teeth:");
    expect(recare).toContain("Radiographs: 2BW; 4PA");
    expect(recare).toContain("Molar occlusion—right: Class I.");
    expect(recare).toContain("CPAP: No.");
    expect(recare).not.toContain("Treatment completed today:");
    expect(recare).not.toContain("Local anesthetic administered:");
    expect(recare).toContain("Recommended dentist recall interval: 6-month dentist recall.");
    expect(recare).toContain("Next Dentist Visit: Synthetic restorative treatment.");
    expect(recare).not.toContain("Next Hygiene Visit:");
  });

  it("can list additional occlusal findings on separate note lines", () => {
    const form = {
      ...createEmptyAdultHygiene2026Form(),
      additionalOcclusalFindings: [
        { id: "spacing", finding: "Spacing", locations: ["Anterior"] },
        { id: "crowding", finding: "Crowding", locations: [] },
      ],
      listAdditionalOcclusalFindings: true,
    };

    expect(buildAdultHygiene2026Summary(form)).toBe(
      `Occlusion:
  Additional occlusal findings:
    - Spacing (location: Anterior).
    - Crowding.`,
    );
  });

  it("uses legacy night-guard answers when a draft has no splint answer", () => {
    const form = {
      ...createEmptyAdultHygiene2026Form(),
      nightGuardStatus: "yes" as const,
      nightGuardUseStatus: "no" as const,
    };

    const summary = buildAdultHygiene2026Summary(form);
    expect(summary).toContain(
      "Occlusal splint (night guard): Yes; does not use.",
    );
    expect(summary).not.toContain("Night guard:");
  });

  it("folds a legacy standalone desensitizer into completed care", () => {
    const summary = buildAdultHygiene2026Summary({
      ...createEmptyAdultHygiene2026Form(),
      desensitizer: "Legacy desensitizing product",
    });

    expect(summary).toContain(
      "Treatment completed today: Legacy desensitizing product application",
    );
    expect(summary).not.toContain("Desensitizer:");
  });

  it("accepts pre-unification 2026 drafts and rejects malformed new card state", () => {
    const legacyDraft = {
      ...createEmptyAdultHygiene2026Form(),
    } as Record<string, unknown>;
    for (const field of [
      "vitalsReadings",
      "radiographs",
      "intraoralPhotosStatus",
      "intraoralPhotosDetails",
      "lymphNodesStatus",
      "lymphNodesFindings",
      "oralHabits",
      "additionalOcclusalFindings",
      "listAdditionalOcclusalFindings",
      "teethStatus",
      "toothFindings",
      "odontogramUpToDate",
      "treatmentOptions",
      "hygieneTreatmentOptions",
      "treatmentPlan",
      "cpapStatus",
      "occlusalSplintStatus",
      "removableDenturesStatus",
      "removableDenturesComment",
      "improvementRequest",
      "recareAdditionalComments",
      "dentalNextVisit",
      "dentalDateBooked",
      "cambra123Assessment",
      "hveStatementApplies",
    ]) {
      delete legacyDraft[field];
    }
    const legacyPeriodontalClassification = {
      ...(legacyDraft.periodontalClassification as Record<string, unknown>),
    };
    const legacyGingivalHealth = {
      ...(legacyPeriodontalClassification.gingivalHealth as Record<
        string,
        unknown
      >),
    };
    delete legacyGingivalHealth.reducedPeriodontiumBases;
    delete legacyGingivalHealth.reducedPeriodontiumBasisDetails;
    legacyPeriodontalClassification.gingivalHealth = legacyGingivalHealth;
    legacyDraft.periodontalClassification = legacyPeriodontalClassification;
    expect(isAdultHygieneDraftForm(legacyDraft)).toBe(true);
    expect(isAdultHygieneDraftForm({ ...legacyDraft, hveStatementApplies: "yes" })).toBe(false);
    expect(
      isAdultHygieneDraftForm({
        ...createEmptyAdultHygiene2026Form(),
        cambra123Assessment: {
          ...createEmptyAdultHygiene2026Form().cambra123Assessment,
          yesItemIds: [42],
        },
      }),
    ).toBe(false);
    expect(
      isAdultHygieneDraftForm({
        ...createEmptyAdultHygiene2026Form(),
        treatmentCompleted: [
          {
            id: "structured-scaling",
            treatmentType: "Scaling",
            toothAreas: ["full mouth"],
            procedureKind: "scaling",
            quantity: "2.5",
            instrumentation: ["hand"],
          },
        ],
      }),
    ).toBe(true);
    expect(
      isAdultHygieneDraftForm({
        ...createEmptyAdultHygiene2026Form(),
        localAnesthesiaNoContraindication: true,
        localAnesthesiaEntries: [
          {
            id: "dyclonine-rinse",
            route: "rinse",
            administrationType: "",
            toothAreas: ["full mouth"],
            product: "Dyclonine 1% rinse",
            amountMl: "5",
            durationSeconds: "60",
            timeAdministered: "20:32",
          },
        ],
      }),
    ).toBe(true);
    expect(
      isAdultHygieneDraftForm({
        ...legacyDraft,
        treatmentPlan: [{ id: 42, treatmentType: "Invalid", toothArea: "" }],
      }),
    ).toBe(false);
  });

  it("adds removable-dentures comments only to documented Yes output", () => {
    const withComment = {
      ...createEmptyAdultHygiene2026Form(),
      removableDenturesStatus: "yes" as const,
      removableDenturesComment: "Upper partial worn during the day",
    };
    expect(buildAdultHygiene2026Summary(withComment)).toContain(
      "Partial/complete removable dentures: Yes—Upper partial worn during the day.",
    );
    expect(
      buildAdultHygiene2026Summary({
        ...withComment,
        removableDenturesStatus: "no",
      }),
    ).toContain("Partial/complete removable dentures: No.");
    expect(
      buildAdultHygiene2026Summary({
        ...withComment,
        removableDenturesStatus: "no",
      }),
    ).not.toContain("Upper partial worn during the day");
  });

  it("preserves legacy OHE fields and note wording in both hygiene templates", () => {
    const legacyOhe = {
      homeCareInstructionReviewed: true,
      ohiAidsReviewed: ["Interdental brush"],
      diseaseProcessReviewed: true,
      standardOheStatementApplies: true,
      oheTopicsReviewed: [
        "Bass brushing",
        "Sulcabrush and interdental brush technique",
      ],
    };
    const expected = `Home care instruction: STRESSED THE IMPORTANCE OF HOMECARE- IDEALLY FLOSSING AT LEAST 1XDAY AND BRUSHING MINIMUM 2XDAY
  OH Aids Reviewed/Recommended: Interdental brush
  REVIEWED DISEASE PROCESS WITH PATIENT TODAY
  Patient's diagnoses and risk factors were explained to them. OHE on etiology of periodontitis and caries; and their risk factors. Demonstration of bass brushing, c-shape flossing technique. Reviewed benefits of Prevident 5000 or Opti-Rinse 0.05%.
  OHE: Bass brushing; Sulcabrush and interdental brush technique.`;

    expect(
      buildAdultHygiene2021Summary({
        ...createEmptyAdultHygiene2021Form(),
        ...legacyOhe,
      }),
    ).toContain(expected);
    expect(
      buildAdultHygiene2026Summary({
        ...createEmptyAdultHygiene2026Form(),
        ...legacyOhe,
      }),
    ).toContain(expected.replace("\n  OH Aids", "\n\nOral Hygiene Education\n  OH Aids"));
  });

  it("charts a completed CAMBRA123 assessment and supersedes legacy risk text", () => {
    const form = createEmptyAdultHygiene2026Form();
    form.cariesRiskLevel = "Moderate";
    form.cariesRiskFactors = ["Legacy factor that must not be mixed in"];
    form.cariesRiskNotes = "Legacy notes";
    form.cambra123Assessment = {
      ...form.cambra123Assessment,
      completionStatus: "complete",
      yesItemIds: [
        "protective.f-toothpaste-twice-daily",
        "risk.frequent-snacking",
        "risk.reduced-salivary-function",
        "disease.new-dentin-cavities",
      ],
      finalRiskLevel: "Extreme",
      notes: "Dry-mouth management reviewed",
    };

    const summary = buildAdultHygiene2026Summary(form);
    expect(summary).toBe(`Caries Risk
  Caries risk category: Extreme.
    CAMBRA123 2021, ages 6–adult, score: 6 (Column 1: -1; Column 2: +4; Column 3: +3).
    Protective factors — Yes: Fluoride toothpaste twice daily or more.
    Biological/environmental risk factors — Yes: Frequent snacking (more than 3 times daily); Reduced salivary function (measured low flow rate).
    Disease indicators — Yes: New cavities or lesions into dentin (radiographically).
    CAMBRA123 notes: Dry-mouth management reviewed.`);
    expect(summary).not.toContain("Legacy factor");
    expect(summary).not.toContain("Legacy notes");
  });

  it("uses independent model, fixture, summary, component, and draft identities", () => {
    const originalForm = createEmptyAdultHygiene2021Form();
    const copiedForm = createEmptyAdultHygiene2026Form();
    copiedForm.patientChiefConcern.push("2026-only concern");

    expect(originalForm.patientChiefConcern).toEqual([]);
    expect(adultHygiene2026Fixture).not.toBe(adultHygiene2021Fixture);
    expect(buildAdultHygiene2026Summary).not.toBe(
      buildAdultHygiene2021Summary,
    );

    const original = getClinicConversionBySourceSlug("adult-hygiene-2021");
    const copy = getClinicConversionBySourceSlug("adult-hygiene-2026");
    expect(copy?.component).not.toBe(original?.component);
    expect(copy?.slug).toBe("adult-hygiene-2026");
  });
});
