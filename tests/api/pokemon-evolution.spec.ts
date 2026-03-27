import { test, expect } from '@playwright/test';
import { fetchPokemon, fetchSpeciesByUrl, fetchEvolutionChainByUrl } from '../../services/pokemon.service';
import { extractSpeciesNames } from '../../utils/evolutionParser';
import { sortPokemonAlphabetically, sortStringsAlphabetically } from '../../utils/customAlphabeticalSort';
import { assertAlphabeticalOrder } from '../../utils/assertOrder';
import {
  validatePokemonResponse,
  validateSpeciesResponse,
  validateEvolutionChainResponse,
} from '../../utils/apiValidators';
import { squirtleEvolutionChain } from '../../fixtures/testData';
import type { PokemonInfo } from '../../types/pokemon';

test.describe('PokéAPI — Squirtle evolution chain', () => {
  test('fetches the full evolution chain, weights, and prints them in alphabetical order', async ({
    request,
  }) => {
    // ── Step 1: Fetch the base Squirtle resource ──────────────────────────────
    const { status: pokemonStatus, data: rawPokemon } = await test.step(
      'GET /pokemon/squirtle',
      async () => fetchPokemon(request, 'squirtle'),
    );

    expect(pokemonStatus, 'GET /pokemon/squirtle should return 200').toBe(200);
    const pokemonData = validatePokemonResponse(rawPokemon);

    // ── Step 2: Fetch the species resource ────────────────────────────────────
    const speciesUrl = pokemonData.species.url;

    const { status: speciesStatus, data: rawSpecies } = await test.step(
      `GET species → ${speciesUrl}`,
      async () => fetchSpeciesByUrl(request, speciesUrl),
    );

    expect(speciesStatus, 'GET species should return 200').toBe(200);
    const speciesData = validateSpeciesResponse(rawSpecies);

    // ── Step 3: Fetch the evolution chain ─────────────────────────────────────
    const evolutionChainUrl = speciesData.evolution_chain.url;

    const { status: chainStatus, data: rawChain } = await test.step(
      `GET evolution-chain → ${evolutionChainUrl}`,
      async () => fetchEvolutionChainByUrl(request, evolutionChainUrl),
    );

    expect(chainStatus, 'GET evolution-chain should return 200').toBe(200);
    const chainData = validateEvolutionChainResponse(rawChain);

    // ── Step 4: Extract all species names from the chain tree ─────────────────
    const speciesNames: string[] = await test.step(
      'Extract species names from chain',
      async () => extractSpeciesNames(chainData.chain),
    );

    // Assert the chain contains exactly the expected members — no native .sort()
    const sortedExpected = sortStringsAlphabetically([...squirtleEvolutionChain]);
    const sortedActual = sortStringsAlphabetically(speciesNames);
    expect(
      sortedActual,
      'Evolution chain must contain squirtle, wartortle, and blastoise',
    ).toEqual(sortedExpected);

    // ── Step 5: Fetch weight for each species member (parallel) ───────────────
    const pokemonInfoList: PokemonInfo[] = await test.step(
      'Fetch weight for each chain member (parallel)',
      async () => {
        return Promise.all(
          speciesNames.map(async (name) => {
            const { status, data: rawData } = await fetchPokemon(request, name);
            expect(status, `GET /pokemon/${name} should return 200`).toBe(200);
            const data = validatePokemonResponse(rawData);
            return { name: data.name, weight: data.weight };
          }),
        );
      },
    );

    // ── Step 6: Sort alphabetically without native .sort() ────────────────────
    const sortedPokemon: PokemonInfo[] = await test.step(
      'Sort Pokémon alphabetically (insertion sort)',
      async () => sortPokemonAlphabetically(pokemonInfoList),
    );

    assertAlphabeticalOrder(sortedPokemon);

    // ── Step 7: Print results ─────────────────────────────────────────────────
    await test.step('Print ordered Pokémon list', async () => {
      console.log('\n========================================');
      console.log('  Squirtle Evolution Chain — Sorted');
      console.log('========================================');
      console.log(`  ${'Name'.padEnd(15)} ${'Weight (hg)'.padStart(12)}`);
      console.log('  ' + '─'.repeat(28));

      for (const pokemon of sortedPokemon) {
        console.log(`  ${pokemon.name.padEnd(15)} ${String(pokemon.weight).padStart(12)}`);
      }

      console.log('========================================\n');
    });
  });
});
