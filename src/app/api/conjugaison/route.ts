import type { NextRequest } from "next/server";
import {
  alwaysAuxEtre,
  getConjugation,
  type FrenchAux,
  type GendersMF,
  type Tense,
} from "french-verbs";
import conjugations from "french-verbs-lefff/dist/conjugations.json";
import type { VerbsInfo } from "french-verbs-lefff";
import type { ConjugationGroup, ConjugationRow } from "@/types/conjugation";

const verbs = conjugations as VerbsInfo;
const pronouns = ["je", "tu", "il / elle / on", "nous", "vous", "ils / elles"];
const imperativePeople = [1, 3, 4];

const groupDefinitions: Array<{
  id: string;
  label: string;
  description: string;
  tenses: Array<[Tense, string]>;
}> = [
  {
    id: "indicatif",
    label: "Indicatif",
    description: "Les faits, les habitudes et les événements situés dans le temps.",
    tenses: [
      ["PRESENT", "Présent"],
      ["IMPARFAIT", "Imparfait"],
      ["PASSE_SIMPLE", "Passé simple"],
      ["FUTUR", "Futur simple"],
      ["PASSE_COMPOSE", "Passé composé"],
      ["PLUS_QUE_PARFAIT", "Plus-que-parfait"],
      ["PASSE_ANTERIEUR", "Passé antérieur"],
      ["FUTUR_ANTERIEUR", "Futur antérieur"],
    ],
  },
  {
    id: "conditionnel",
    label: "Conditionnel",
    description: "Les hypothèses, les souhaits, les demandes polies et les informations rapportées.",
    tenses: [
      ["CONDITIONNEL_PRESENT", "Présent"],
      ["CONDITIONNEL_PASSE_1", "Passé — 1re forme"],
      ["CONDITIONNEL_PASSE_2", "Passé — 2e forme"],
    ],
  },
  {
    id: "subjonctif",
    label: "Subjonctif",
    description: "La nécessité, le doute, le souhait, l’émotion et la subjectivité.",
    tenses: [
      ["SUBJONCTIF_PRESENT", "Présent"],
      ["SUBJONCTIF_IMPARFAIT", "Imparfait"],
      ["SUBJONCTIF_PASSE", "Passé"],
      ["SUBJONCTIF_PLUS_QUE_PARFAIT", "Plus-que-parfait"],
    ],
  },
  {
    id: "imperatif",
    label: "Impératif",
    description: "Les ordres, les conseils, les consignes et les invitations.",
    tenses: [
      ["IMPERATIF_PRESENT", "Présent"],
      ["IMPERATIF_PASSE", "Passé"],
    ],
  },
  {
    id: "formes",
    label: "Formes impersonnelles",
    description: "L’infinitif et les participes employés sans sujet conjugué.",
    tenses: [
      ["INFINITIF", "Infinitif présent"],
      ["INFINITIF_PASSE", "Infinitif passé"],
      ["PARTICIPE_PRESENT", "Participe présent"],
      ["PARTICIPE_PASSE", "Participe passé"],
      ["PARTICIPE_PASSE_COMPOSE", "Participe passé composé"],
    ],
  },
];

function parseVerb(input: string) {
  const normalized = input.trim().toLocaleLowerCase("fr").replace(/\s+/g, " ");
  const pronominal = /^(se |s[’'])/.test(normalized);
  const verb = normalized.replace(/^se /, "").replace(/^s[’']/, "");
  return { normalized, pronominal, verb };
}

function subjectFor(person: number, form: string, subjunctive: boolean) {
  if (person !== 0) return subjunctive ? `que ${pronouns[person]}` : pronouns[person];
  const elide = /^[aeiouyàâäéèêëîïôöùûüh]/i.test(form);
  if (subjunctive) return elide ? "que j’" : "que je";
  return elide ? "j’" : "je";
}

function conjugate(
  verb: string,
  tense: Tense,
  person: number,
  auxiliary: FrenchAux,
  gender: GendersMF,
  pronominal: boolean,
) {
  return getConjugation(
    verbs,
    verb,
    tense,
    person,
    {
      aux: auxiliary,
      agreeGender: gender,
      agreeNumber: person >= 3 ? "P" : "S",
    },
    pronominal,
    undefined,
    undefined,
    "Act",
  );
}

function rowsForTense(
  verb: string,
  tense: Tense,
  auxiliary: FrenchAux,
  gender: GendersMF,
  pronominal: boolean,
): ConjugationRow[] {
  if (tense === "PARTICIPE_PASSE") {
    return [
      ["masculin singulier", "M", "S"],
      ["masculin pluriel", "M", "P"],
      ["féminin singulier", "F", "S"],
      ["féminin pluriel", "F", "P"],
    ].map(([subject, agreeGender, agreeNumber]) => ({
      subject,
      form: getConjugation(
        verbs,
        verb,
        tense,
        0,
        { aux: auxiliary, agreeGender: agreeGender as GendersMF, agreeNumber: agreeNumber as "S" | "P" },
        pronominal,
        undefined,
        undefined,
        "Act",
      ),
    }));
  }

  if (["INFINITIF", "INFINITIF_PASSE", "PARTICIPE_PRESENT", "PARTICIPE_PASSE_COMPOSE"].includes(tense)) {
    return [{ subject: "", form: conjugate(verb, tense, 2, auxiliary, gender, pronominal) }];
  }

  const people = tense.startsWith("IMPERATIF") ? imperativePeople : [0, 1, 2, 3, 4, 5];
  const subjunctive = tense.startsWith("SUBJONCTIF");
  return people.map((person) => {
    const form = conjugate(verb, tense, person, auxiliary, gender, pronominal);
    return {
      subject: tense.startsWith("IMPERATIF") ? pronouns[person] : subjectFor(person, form, subjunctive),
      form,
    };
  });
}

export function GET(request: NextRequest) {
  const requestedVerb = request.nextUrl.searchParams.get("verb") ?? "être";
  const requestedAuxiliary = request.nextUrl.searchParams.get("aux")?.toUpperCase();
  const gender: GendersMF = request.nextUrl.searchParams.get("gender")?.toUpperCase() === "F" ? "F" : "M";
  const { normalized, pronominal, verb } = parseVerb(requestedVerb.slice(0, 80));

  if (!verb || !Object.prototype.hasOwnProperty.call(verbs, verb)) {
    const suggestions = Object.keys(verbs)
      .filter((candidate) => candidate.startsWith(verb) && /^[a-zàâäéèêëîïôöùûüç-]+$/i.test(candidate))
      .slice(0, 8);
    return Response.json(
      { error: "Ce verbe n’a pas été trouvé. Vérifiez son infinitif.", suggestions },
      { status: 404 },
    );
  }

  const automaticAuxiliary: FrenchAux = pronominal || alwaysAuxEtre(verb) ? "ETRE" : "AVOIR";
  const auxiliary: FrenchAux = requestedAuxiliary === "ETRE" || requestedAuxiliary === "AVOIR"
    ? requestedAuxiliary
    : automaticAuxiliary;

  try {
    const groups: ConjugationGroup[] = groupDefinitions.map((group) => ({
      id: group.id,
      label: group.label,
      description: group.description,
      tables: group.tenses.map(([tense, label]) => ({
        id: tense,
        label,
        rows: rowsForTense(verb, tense, auxiliary, gender, pronominal),
      })),
    }));

    return Response.json({
      verb,
      displayVerb: pronominal ? normalized : verb,
      auxiliary,
      pronominal,
      totalVerbs: Object.keys(verbs).length,
      groups,
    });
  } catch {
    return Response.json(
      { error: "Les tableaux de ce verbe ne sont pas disponibles pour toutes les formes." },
      { status: 422 },
    );
  }
}

