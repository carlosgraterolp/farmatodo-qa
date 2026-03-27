import { APIRequestContext } from '@playwright/test';
import type {
  PokemonApiResponse,
  PokemonSpeciesApiResponse,
  EvolutionChainApiResponse,
} from '../types/pokemon';

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

/**
 * Fetches the base Pokemon resource by name (e.g. "squirtle").
 * Returns the raw API response and the underlying HTTP status code.
 */
export async function fetchPokemon(
  request: APIRequestContext,
  name: string,
): Promise<{ status: number; data: PokemonApiResponse }> {
  const response = await request.get(`${POKEAPI_BASE}/pokemon/${name}`);
  return { status: response.status(), data: await response.json() };
}

/**
 * Fetches a Pokemon species resource by its full URL.
 */
export async function fetchSpeciesByUrl(
  request: APIRequestContext,
  url: string,
): Promise<{ status: number; data: PokemonSpeciesApiResponse }> {
  const response = await request.get(url);
  return { status: response.status(), data: await response.json() };
}

/**
 * Fetches a full evolution chain by its full URL.
 */
export async function fetchEvolutionChainByUrl(
  request: APIRequestContext,
  url: string,
): Promise<{ status: number; data: EvolutionChainApiResponse }> {
  const response = await request.get(url);
  return { status: response.status(), data: await response.json() };
}
