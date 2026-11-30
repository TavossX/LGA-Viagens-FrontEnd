const MUNICIPIOS_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios';
const PAISES_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/paises';

interface MunicipioResponse {
  nome: string;
  microrregiao?: {
    mesorregiao?: {
      UF?: {
        sigla?: string;
      };
    };
  };
}

interface PaisResponse {
  nome: string;
}

let municipiosPromise: Promise<string[]> | null = null;
let paisesPromise: Promise<string[]> | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Falha ao carregar dados do IBGE (${response.status}).`);
  }

  return (await response.json()) as T;
}

export function loadCityOptions(): Promise<string[]> {
  if (!municipiosPromise) {
    municipiosPromise = fetchJson<MunicipioResponse[]>(MUNICIPIOS_URL)
      .then((municipios) =>
        municipios
          .map((municipio) => {
            const uf = municipio.microrregiao?.mesorregiao?.UF?.sigla;

            return uf ? `${municipio.nome} - ${uf}` : municipio.nome;
          })
          .sort((a, b) => a.localeCompare(b, 'pt-BR')),
      )
      .catch((error: unknown) => {
        municipiosPromise = null;
        throw error;
      });
  }

  return municipiosPromise;
}

export function loadCountryOptions(): Promise<string[]> {
  if (!paisesPromise) {
    paisesPromise = fetchJson<PaisResponse[]>(PAISES_URL)
      .then((paises) =>
        paises
          .map((pais) => pais.nome)
          .sort((a, b) => a.localeCompare(b, 'pt-BR')),
      )
      .catch((error: unknown) => {
        paisesPromise = null;
        throw error;
      });
  }

  return paisesPromise;
}
