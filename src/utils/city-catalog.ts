import { apiRequest } from '../api/api-client';
import { ProfessionalsResponse } from '../types/api';
import { normalizeSearchText } from './service-search';

export interface CityOption { city: string; state: string; professionalCount?: number; }

/** O nome sem acento fica pronto: normalizar 5.570 cidades a cada letra digitada travaria a tela. */
export interface IndexedCity extends CityOption { searchName: string; }

interface IbgeCity { 'municipio-nome': string; 'UF-sigla': string; }

// A mesma fonte do site. Uma chamada traz o país inteiro (cerca de 120 KB compactados), então a busca não precisa do estado.
const citiesUrl = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado';
const requestTimeout = 12000;
const maximumResults = 40;

let catalogRequest: Promise<IndexedCity[]> | null = null;

export function cityKey({ city, state }: CityOption) { return `${normalizeSearchText(city)}|${state.toUpperCase()}`; }
function indexedKey({ searchName, state }: IndexedCity) { return `${searchName}|${state}`; }
function indexCity(option: CityOption): IndexedCity { return { ...option, searchName: normalizeSearchText(option.city) }; }
// Comparação simples de texto. localeCompare leva segundos no motor do celular com a lista inteira.
function compareNames(first: IndexedCity, second: IndexedCity) {
  if (first.searchName === second.searchName) return 0;
  return first.searchName < second.searchName ? -1 : 1;
}

async function fetchCities(): Promise<IndexedCity[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), requestTimeout);
  try {
    const response = await fetch(citiesUrl, { signal: controller.signal });
    if (!response.ok) throw new Error('Lista de cidades indisponível.');
    const cities = await response.json() as IbgeCity[];
    return cities.map(city => indexCity({ city: city['municipio-nome'], state: city['UF-sigla'] })).sort(compareNames);
  } finally { clearTimeout(timeout); }
}

/** Carrega uma vez por sessão. Se falhar, a próxima abertura tenta de novo. */
export function loadCityCatalog() {
  if (!catalogRequest) catalogRequest = fetchCities().catch(failure => { catalogRequest = null; throw failure; });
  return catalogRequest;
}

/** Cidades que já têm profissionais, com as mais cheias primeiro. */
export async function loadServedCities(): Promise<IndexedCity[]> {
  const { professionals } = await apiRequest<ProfessionalsResponse>('/professionals?limit=50');
  const cities = new Map<string, IndexedCity & { professionalCount: number }>();
  for (const { city, state } of professionals) {
    if (!city?.trim() || !state?.trim()) continue;
    const option = { ...indexCity({ city: city.trim(), state: state.trim().toUpperCase() }), professionalCount: 1 };
    const current = cities.get(indexedKey(option));
    if (current) current.professionalCount += 1;
    else cities.set(indexedKey(option), option);
  }
  return [...cities.values()].sort((first, second) => second.professionalCount - first.professionalCount || compareNames(first, second));
}

/** Junta as duas listas sem repetir cidade. A grafia usada nos perfis vence, porque é ela que o servidor compara. */
export function mergeCities(served: IndexedCity[], catalog: IndexedCity[]) {
  const servedKeys = new Set(served.map(indexedKey));
  return [...served, ...catalog.filter(option => !servedKeys.has(indexedKey(option)))];
}

/** Aceita "caruaru" ou "Caruaru, PE". Quem começa com o texto vem antes; no empate, com profissionais e do estado atual. */
export function searchCities(options: IndexedCity[], term: string, currentState?: string) {
  const [cityTerm, stateTerm = ''] = term.split(',').map(part => normalizeSearchText(part).trim());
  if (!cityTerm) return [];
  const rank = ({ searchName }: IndexedCity) => {
    if (searchName === cityTerm) return 0;
    if (searchName.startsWith(cityTerm)) return 1;
    return 2;
  };
  return options
    .filter(option => option.searchName.includes(cityTerm) && option.state.toLowerCase().startsWith(stateTerm))
    .map(option => ({ option, rank: rank(option) }))
    .sort((first, second) => first.rank - second.rank
      || Number(Boolean(second.option.professionalCount)) - Number(Boolean(first.option.professionalCount))
      || Number(second.option.state === currentState) - Number(first.option.state === currentState))
    .slice(0, maximumResults)
    .map(({ option }) => option);
}
