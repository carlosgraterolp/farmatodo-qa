import type { PokemonInfo } from '../types/pokemon';

/**
 * Core insertion sort over a generic array using a comparator.
 * Every public sort function in this module delegates here so the
 * algorithm lives in exactly one place.
 */
function insertionSort<T>(items: T[], compare: (a: T, b: T) => number): T[] {
  const result: T[] = [...items];

  for (let i = 1; i < result.length; i++) {
    const current = result[i];
    let j = i - 1;

    while (j >= 0 && compare(result[j], current) > 0) {
      result[j + 1] = result[j];
      j -= 1;
    }

    result[j + 1] = current;
  }

  return result;
}

/**
 * Sorts an array of PokemonInfo objects alphabetically by `name`.
 * Pure — returns a new array, never mutates the original.
 */
export function sortPokemonAlphabetically(items: PokemonInfo[]): PokemonInfo[] {
  return insertionSort(items, (a, b) => (a.name > b.name ? 1 : a.name < b.name ? -1 : 0));
}

/**
 * Sorts an array of plain strings alphabetically.
 * Used in assertions where we need to compare string sets without
 * reaching for Array.prototype.sort().
 */
export function sortStringsAlphabetically(items: string[]): string[] {
  return insertionSort(items, (a, b) => (a > b ? 1 : a < b ? -1 : 0));
}
