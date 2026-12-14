/** Program og måltider for én dag, slått sammen for «I dag» og «Min side». */
export interface Day {
  dato: string;
  navn: string;
  kort: string;
  hendelser: { tid: string; hva: string; hvor: string; hvem: string }[];
  maltider: { maltid: string; hva: string; hvor: string; ansvarlig: string; status: string }[];
  retter: { rett: string; detaljer: string; ansvarlig: string; status: string }[];
}
