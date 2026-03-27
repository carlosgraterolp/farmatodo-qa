import { expect } from '@playwright/test';
import type { PokemonInfo } from '../types/pokemon';

/**
 * Asserts that every consecutive pair in `sortedPokemon` is in
 * non-descending alphabetical order by name.
 *
 * Extracted from the spec per the TODO so it can be reused in any
 * test that needs to verify custom-sort output.
 */
export function assertAlphabeticalOrder(sortedPokemon: PokemonInfo[]): void {
  for (let i = 0; i < sortedPokemon.length - 1; i++) {
    expect(
      sortedPokemon[i].name <= sortedPokemon[i + 1].name,
      `"${sortedPokemon[i].name}" should come before "${sortedPokemon[i + 1].name}"`,
    ).toBe(true);
  }
}
