# 2026 Adult Hygiene Unified Encounter

- Date: 2026-08-08
- Status: Implemented; clinical acceptance pending

## Purpose

The 2026 Adult Hygiene workspace owns one encounter state and can generate
three notes without duplicating shared clinical facts:

1. **Complete** — Recare assessment, hygiene assessment and completed hygiene
   treatment.
2. **Hygiene** — Hygiene assessment and treatment only. EOE and IOE are
   intentionally omitted.
3. **Recare** — Recare assessment only. EOE and IOE are included.

## Shared and output-specific content

| Content | Complete | Hygiene | Recare |
| --- | --- | --- | --- |
| Patient/team, consent and history | Yes | Yes | Yes |
| Sterilization and checked PPE and HVE statements | Yes | Yes | Yes |
| Records, EOE/IOE, teeth, odontogram and occlusion | Yes | No | Yes |
| Hygiene and periodontal assessment | Yes | Yes | No |
| Caries risk | Yes | Yes | Yes |
| Oral hygiene education and treatment completed | Yes | Yes | No |
| Treatment options and coordinated recommendations | Yes | Yes | Yes |
| Recare interval and dental follow-up | Yes | No | Yes |
| Hygiene interval and hygiene follow-up | Yes | Yes | No |

## Ordering

The complete note follows encounter context, records and concern, Recare
clinical examination, appliances/history, hygiene and periodontal assessment,
risk, education, coordinated recommendations, treatment completed, then
separate Recare/dental and hygiene follow-up.

### Generated-note grouping (2026-10-07)

The 2026 Adult and Adolescent templates share these output rules in all three
note modes wherever the corresponding content is included:

- The checked PPE statement follows sterilization codes, without a leading
  hyphen. It also appears in Recare/Dentist output and remains documentable
  when no sterilization codes are entered. It is omitted when unchecked.
- Documented premedication follows medical history immediately. A single blank
  line separates consent/medical history/premedication from the first documented
  vital reading. Readings and their average stay together. Empty vitals add no
  spacing.
- Oral habits form a separate paragraph before `Occlusion:`. Documented
  occlusal findings appear below that heading with two-space indentation;
  listed additional findings retain their nested bullets at four spaces.
- `Appliances and Relevant History` groups applicable devices and history,
  patient-requested improvements, and additional comments/notes into up to
  three paragraphs. Detail lines have two-space indentation, with one blank
  line between nonempty paragraphs. Empty headings and paragraphs are omitted.
  Existing inclusion rules still apply: Hygiene/Hygienist includes the splint,
  orthodontic history, retainers, and additional notes; Recare/Dentist includes
  CPAP, removable dentures, improvement requests, and recare comments but omits
  hygiene additional notes. Complete/Combined includes all applicable content.
- A compatible selected status appears on the `Periodontal diagnosis and status:`
  line. Active and Stable precede the diagnosis. The longer statuses follow it
  in parentheses. The status comment and optional rationale each have their own line.
  Beneath `Current periodontal condition:`, these details and applicable health/gingivitis, stage, and grade
  override explanations use two-space indentation, including continuation
  lines. Without a current-condition heading, diagnosis details remain flush
  left. Existing classification and status inclusion rules are unchanged.
- CAMBRA begins with `Caries risk category: {clinician selection}.` (or
  `Not documented.` when no category is selected). The next line is
  `  CAMBRA123 2021, ages 6–adult, score: …`, followed by protective factors,
  biological/environmental risk factors, disease indicators, and optional
  notes. Every detail line has two leading spaces.
- An untouched CAMBRA assessment is omitted. A started or otherwise filled
  assessment whose status is not complete says
  `  CAMBRA123 2021, ages 6–adult: Incomplete.` instead of publishing a score.
  Documented factors, clinician selection, and notes remain visible. An
  explicitly completed assessment with no Yes factors still reports its
  zero score and `None` factor groups; no category is inferred.
- Oral hygiene compliance and its optional comment precede current flossing
  and brushing habits in one paragraph. Home-care instruction and the remaining
  education each form separate paragraphs. A documented goal follows in its own
  paragraph as `- Hygiene goal: …`; an empty or whitespace-only goal adds
  neither a bullet nor extra blank lines.
- Treatment completed and local anesthesia form separate paragraphs. Omitting
  either adds no leading, trailing, or extra blank lines.
- Nonempty paragraphs have one blank line between them, with no trailing
  spaces or extra gaps from omitted content. Recare and hygiene follow-up
  remain separate paragraphs.

These are generated-output changes; stored clinical selections, the entry
forms, note header logic, and older template versions retain their existing behavior.

### HVE and patient-reported habits

In both 2026 templates, the HVE checkbox starts checked on new encounters, as
PPE does. It is independently editable, including when sterilization codes are
entered. When checked, `HVE was used for all aerosol-producing procedures.`
appears after the PPE line in Sterilization and PPE in all three output modes.
Drafts without an HVE value restore with the checkbox unchecked.

Documented flossing and brushing frequencies follow `Patient reports the
following current habits:` in outputs that include Oral Hygiene Habits.

## Terminology and compatibility

Visible 2021 and 2026 wording uses **Last Recare Date** and **Recommended
Recare Interval**. Existing internal `noteLastRecallDate`, `recallInterval` and
catalogue identifiers remain unchanged so older local drafts and remembered
catalogue data continue to restore.

Older 2026 drafts are merged with the current empty encounter shape. Legacy
hygiene recommendation fields continue to format when no coordinated plan has
been entered.

The shared **Partial/complete removable dentures** control exposes an optional
patient-specific comment only when Yes is selected. The comment is appended to
the affirmative note line when non-empty, remains hidden from output for No or
Not documented, and restores if the clinician returns the status to Yes. Drafts
saved before the comment field existed restore with an empty comment.

## Consolidated EOE/TMJ/lymph-node and OHE controls

The structured EOE card owns coordinated **Temporomandibular assessment** and
**Lymph nodes** groups without an additional intermediate section title. The
Temporomandibular assessment contains TMJ status and free text, structured
**TMJ clicking**, Masseter palpation, and TMJ loading. Selecting clicking
promotes TMJ to Findings.
Changing TMJ to WNL or Not assessed confirms before clearing TMJ text and the
linked clicking finding. A restored draft that contains clicking with another
TMJ status is not silently rewritten: the form identifies the conflict and
offers explicit keep-clicking or remove-clicking actions.

The Lymph nodes group follows the same interaction. Its status and findings
control owns the structured **Palpable** action, which continues to generate
the established “palpable lymph nodes” note fragment with optional laterality,
location, and swelling. Selecting Palpable promotes Lymph nodes to Findings;
changing the status away from Findings confirms before clearing linked data.
Drafts saved before the status fields existed retain the structured finding and
offer explicit keep-or-remove resolution. Masseter palpation and TMJ loading
retain independent statuses and generated lines within the shared
Temporomandibular assessment fieldset.

The 2021 and 2026 Oral Hygiene and Education sections share one coordinated
education card. Standard OHE identifies the concepts it covers; while applied,
those concepts are omitted from new additional-topic choices. Brushing and
flossing frequency coaching, other education, aids/products, notes, and the
hygiene goal remain separately documentable. Existing drafts with both
Standard OHE and separately selected covered education keep every stored value
and the existing note wording until the clinician explicitly removes the
covered duplicate selections.

This consolidation changes presentation and conflict handling only. It does
not add a draft migration, rename persisted properties, or change the summary
renderers.

## Completed-care composition

The 2026 Records section treats its radiograph values as radiographs taken
today. Bitewings, periapicals, and panoramic images use compact quantity
controls with defaults of 4 BW, 3 PA, and 1 PAN. Other radiograph text remains
available. Changing these values maintains source-linked entries at the start
of Treatment completed today; linked entries can only be removed by changing
the Records source.

An explicit **Recare exam** action adds one idempotent **Dentist Recare
Exam** entry after linked radiographs. It records the completed service but does
not infer normal EOE/IOE findings. The Recare-only output continues to omit the
Treatment completed today block; Complete and Hygiene outputs include it.

Common adult hygiene procedures use structured cards in both the 2021 and 2026
forms:

- Scaling has an editable quantity in 0.5U steps, default 3U, independent Hand
  and Power instrumentation toggles, and a conditional editable power device
  with Cavitron as the standard default.
- Selective polish has an editable quantity, default 1U, and defaults to
  EnamelPro Strawberry with Fluoride.
- OHE previews a concise recap derived from documented education. The recap
  stays synchronized until the clinician customizes it; **Reset from
  education** restores derived behavior.

**Apply standard treatment** retains Dyclonine 1% rinse and FMP, then adds the
structured scaling, polish, OHE, and FluoriMax varnish procedures in clinical
sequence. Common procedures can also be added individually. The free-text
catalogue remains available for other treatment, but quantity-specific scaling
and polish starters are removed because their quantities now belong to the
procedure cards.

Structured properties are optional additions to the accepted treatment row.
Legacy rows and drafts without them retain their exact existing output and are
not silently converted.

## Decision support

Decision support is derived from the current encounter without changing a
clinical selection automatically.

- With the periodontal diagnosis unassessed, the form shows every supported
  diagnosis category that remains compatible with the documented evidence,
  the evidence supporting each possibility, and missing information that may
  narrow the list. The clinician still selects the diagnosis.
- Caries risk is not inferred as Low from an empty factor list. Documented
  frequent sugar exposure or hyposalivation can produce a High suggestion;
  other recognized contributing conditions produce a Moderate working
  suggestion. A general history of caries in the last 36 months remains
  Moderate until lesion/restoration count distinguishes the adult ADA 1–2 and
  3-or-more thresholds. Custom factors are disclosed as unmapped.
- Applying a caries suggestion requires an explicit action. Suggestion
  calculation and preview do not mutate the encounter.

The caries rules follow the ADA Caries Risk Assessment Form for patients over
age 6. Periodontal health and gingivitis candidates use the 2018 World Workshop
BOP and probing-depth case thresholds already used by the periodontal
classification engine.

## Quick documentation in the 2026 hygiene forms

Both entry modes and both age variants share a visit-level BP comment beneath the
readings and an independent, initially unchecked elevated-BP counselling statement.
The statement includes the patient's expressed intent to follow up. Stain habits,
anterior mandibular calculus banding, home-care learning potential, education,
the interdental-brush goal, and the emergency exam each require explicit selection.
The flossing and Bass-brushing checkbox uses the same editable goal as Standard
OHE. Selecting either records the goal once. Unchecking the goal preserves other
lines in the goal field.

With periodontitis selected, the current status choices and optional rationale
appear together after stage and grade, respecting existing context restrictions. The optional rationale
prints only entered measurements and selected smoking and diabetes statuses.
The CAMBRA123 assessment factors panel includes a separate card for unscored
additional factors. They may be documented independently of a CAMBRA assessment. Starter follow-up phrases print dentist recall and hygiene
re-care wording. The shared chief-concern catalogue uses No concerns reported.
