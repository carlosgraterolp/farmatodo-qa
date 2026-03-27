/**
 * Raw PokéAPI response shapes — only the fields we actually use.
 */

export interface PokemonApiResponse {
  name: string;
  weight: number;
  species: {
    name: string;
    url: string;
  };
}

export interface PokemonSpeciesApiResponse {
  name: string;
  evolution_chain: {
    url: string;
  };
}

export interface EvolutionChainLink {
  species: {
    name: string;
    url: string;
  };
  evolves_to: EvolutionChainLink[];
}

export interface EvolutionChainApiResponse {
  id: number;
  chain: EvolutionChainLink;
}

/**
 * Domain object used across tests and utilities.
 */
export interface PokemonInfo {
  name: string;
  weight: number;
}
