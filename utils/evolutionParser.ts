import type { EvolutionChainLink } from '../types/pokemon';

/**
 * Recursively traverses a PokéAPI evolution chain tree and collects
 * every species name found at any depth.
 *
 * The chain node has:
 *   - species.name  → the Pokemon at this node
 *   - evolves_to[]  → zero or more next-stage branches
 *
 * We perform a depth-first traversal so the list is returned in
 * evolutionary order (base → stage 1 → stage 2 → ...).
 */
export function extractSpeciesNames(chain: EvolutionChainLink): string[] {
  const names: string[] = [chain.species.name];

  for (const nextLink of chain.evolves_to) {
    const downstream = extractSpeciesNames(nextLink);
    names.push(...downstream);
  }

  return names;
}
