import type {
  PokemonApiResponse,
  PokemonSpeciesApiResponse,
  EvolutionChainApiResponse,
  EvolutionChainLink,
} from '../types/pokemon';

/**
 * Lightweight runtime contract validators for PokéAPI responses.
 *
 * They are intentionally minimal: they verify the fields our code
 * actually reads. If PokéAPI renames or removes a field these will
 * throw a clear, descriptive error rather than producing a cryptic
 * "Cannot read property of undefined" deep inside the test.
 *
 * Kept dependency-free (no Zod / ajv) to stay lean. If the surface
 * area of validated fields grows significantly, migrating to Zod is
 * straightforward — the function signatures stay the same.
 */

class ApiContractError extends Error {
  constructor(resource: string, field: string) {
    super(`PokéAPI contract violation — "${resource}" response is missing field: ${field}`);
    this.name = 'ApiContractError';
  }
}

function assertField(value: unknown, resource: string, field: string): void {
  if (value === undefined || value === null) {
    throw new ApiContractError(resource, field);
  }
}

export function validatePokemonResponse(data: unknown): PokemonApiResponse {
  const d = data as Record<string, unknown>;
  assertField(d?.name, 'pokemon', 'name');
  assertField(d?.weight, 'pokemon', 'weight');
  assertField((d?.species as Record<string, unknown>)?.url, 'pokemon', 'species.url');
  return d as unknown as PokemonApiResponse;
}

export function validateSpeciesResponse(data: unknown): PokemonSpeciesApiResponse {
  const d = data as Record<string, unknown>;
  assertField(d?.name, 'species', 'name');
  assertField(
    (d?.evolution_chain as Record<string, unknown>)?.url,
    'species',
    'evolution_chain.url',
  );
  return d as unknown as PokemonSpeciesApiResponse;
}

function validateChainLink(link: unknown, path: string): void {
  const l = link as Record<string, unknown>;
  assertField((l?.species as Record<string, unknown>)?.name, 'evolution-chain', `${path}.species.name`);
  assertField(l?.evolves_to, 'evolution-chain', `${path}.evolves_to`);
}

export function validateEvolutionChainResponse(data: unknown): EvolutionChainApiResponse {
  const d = data as Record<string, unknown>;
  assertField(d?.chain, 'evolution-chain', 'chain');
  validateChainLink(d.chain, 'chain');

  // Recursively validate every node we will actually traverse
  function walkLinks(link: EvolutionChainLink, path: string): void {
    for (let i = 0; i < link.evolves_to.length; i++) {
      const child = link.evolves_to[i];
      validateChainLink(child, `${path}.evolves_to[${i}]`);
      walkLinks(child, `${path}.evolves_to[${i}]`);
    }
  }

  walkLinks(d.chain as EvolutionChainLink, 'chain');
  return d as unknown as EvolutionChainApiResponse;
}
