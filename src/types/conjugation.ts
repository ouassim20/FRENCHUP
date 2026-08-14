export interface ConjugationRow {
  subject: string;
  form: string;
}

export interface ConjugationTable {
  id: string;
  label: string;
  rows: ConjugationRow[];
}

export interface ConjugationGroup {
  id: string;
  label: string;
  description: string;
  tables: ConjugationTable[];
}

export interface ConjugationResponse {
  verb: string;
  displayVerb: string;
  auxiliary: "AVOIR" | "ETRE";
  pronominal: boolean;
  totalVerbs: number;
  groups: ConjugationGroup[];
}

