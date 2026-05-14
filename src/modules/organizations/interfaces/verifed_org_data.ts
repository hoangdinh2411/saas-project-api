export interface VerifiedOrganizationData {
  avregistreradOrganisation: AvregisteradOrganisation | null;
  avregistreringsorsak: AvregisteradOrsak | null;

  juridiskForm: JuridiskForm;

  namnskyddslopnummer: string | null;

  naringsgrenOrganisation: NaringsgrenOrganisation;

  organisationsdatum: Organisationsdatum;

  organisationsform: Organisationsform;

  organisationsidentitet: Organisationsidentitet;

  organisationsnamn: Organisationsnamn;

  pagaendeAvvecklingsEllerOmstruktureringsforfarande: string | null;

  postadressOrganisation: PostadressOrganisation;

  registreringsland: KodKlartext;

  reklamsparr: string | null;

  verksamOrganisation: VerksamOrganisation;

  verksamhetsbeskrivning: Verksamhetsbeskrivning;
}

export interface AvregisteradOrganisation {
  avregistreringsdatum: string;
  dataproducent: string;
  fel: null;
}
export interface AvregisteradOrsak {
  kod: string;
  klartext: string;
  dataproducent: string;
  fel: null;
}
export interface JuridiskForm {
  kod: string;
  klartext: string;
  dataproducent: string;
  fel: string | null;
}

export interface NaringsgrenOrganisation {
  sni: ISniCode[];
  dataproducent: string;
  fel: string | null;
}

export interface ISniCode {
  kod: string;
  klartext: string;
}

export interface Organisationsdatum {
  registreringsdatum: string; // ISO date string
  dataproducent: string;
  fel: string | null;
  infortHosScb: string | null;
}

export interface Organisationsform {
  kod: string;
  klartext: string;
  dataproducent: string;
  fel: string | null;
}

export interface Organisationsidentitet {
  identitetsbeteckning: string;
  typ: KodKlartext;
}

export interface KodKlartext {
  kod: string;
  klartext: string;
}

export interface Organisationsnamn {
  dataproducent: string;
  fel: string | null;
  organisationsnamnLista: OrganisationsnamnPost[];
}

export interface OrganisationsnamnPost {
  namn: string;
  organisationsnamntyp: KodKlartext;
  registreringsdatum: string; // ISO date string
  verksamhetsbeskrivningSarskiltForetagsnamn: string | null;
}

export interface PostadressOrganisation {
  postadress: Postadress;
  dataproducent: string;
  fel: string | null;
}

export interface Postadress {
  postnummer: string;
  coAdress: string | null;
  land: string | null;
  postort: string;
  utdelningsadress: string;
}

export interface VerksamOrganisation {
  kod: string;
  dataproducent: string;
  fel: string | null;
}

export interface Verksamhetsbeskrivning {
  beskrivning: string;
  dataproducent: string;
  fel: string | null;
}
