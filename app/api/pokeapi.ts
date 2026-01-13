import * as Network from "expo-network";
import { cache } from "../utils/cache";
import { storage } from "../utils/storage";

const BASE_URL = "https://pokeapi.co/api/v2";

// Check network connectivity
const isOnline = async () => {
  try {
    const networkState = await Network.getNetworkStateAsync();
    return networkState.isConnected && networkState.isInternetReachable;
  } catch {
    return false;
  }
};

export const fetchPokemonList = async (limit = 50, offset = 0) => {
  const cacheKey = `pokemon_list_${offset}`;
  // Check in-memory cache first
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  // Check if online
  const online = await isOnline();

  if (!online) {
    // Load from local storage if offline
    const cached = await storage.getPokemonList();
    if (cached) {
      return {
        pokemon: cached.pokemon.slice(offset, offset + limit),
        hasMore: offset + limit < cached.pokemon.length,
        fromCache: true,
      };
    }
    throw new Error("No internet connection and no cached data available");
  }
  try {
    const response = await fetch(
      `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );
    const data = await response.json();
    const detailedPokemon = await Promise.all(
      data.results.map(async (pokemon: any) => {
        const res = await fetch(pokemon.url);

        console.log("Raw Pokemon Details data:", data);
        const details = await res.json();
        return {
          id: details.id,
          name: details.name,
          image: details.sprites.other["official-artwork"].front_default,
          types: details.types.map((t: any) => t.type.name),
          height: details.height,
          weight: details.weight,
          abilities: details.abilities.map((a: any) => a.ability.name),
          stats: details.stats,
        };
      })
    );

    const result = {
      pokemon: detailedPokemon,
      hasMore: data.next !== null,
      fromCache: false,
    };

    // Cache the result
    cache.set(cacheKey, result);

    // Save to local storage for offline use
    const existingData = await storage.getPokemonList();
    const allPokemon = existingData
      ? [...existingData.pokemon, ...detailedPokemon]
      : detailedPokemon;
    await storage.savePokemonList(allPokemon, offset + limit);

    return result;
  } catch (error) {
    console.error("Error fetching Pokemon list:", error);

    // Try to load from storage on error
    const cached = await storage.getPokemonList();
    if (cached) {
      return {
        pokemon: cached.pokemon.slice(offset, offset + limit),
        hasMore: offset + limit < cached.pokemon.length,
        fromCache: true,
      };
    }

    throw error;
  }
};

export const fetchPokemonDescription = async (id: any) => {
  const cacheKey = `description_${id}`;

  // Check in-memory cache
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  // Check local storage
  const cached = await storage.getPokemonDetail(id);
  if (cached?.description) {
    cache.set(cacheKey, cached.description);
    return cached.description;
  }

  // Check if online
  const online = await isOnline();
  if (!online) {
    return "No description available offline.";
  }

  try {
    const response = await fetch(`${BASE_URL}/pokemon-species/${id}`);
    const species = await response.json();
    const description =
      species.flavor_text_entries
        .find((entry: any) => entry.language.name === "en")
        ?.flavor_text.replace(/\f/g, " ") || "No description available.";

    // Cache the result
    cache.set(cacheKey, description);

    // Save to local storage
    await storage.savePokemonDetail(id, { description });

    return description;
  } catch (error) {
    console.error("Error fetching Pokemon description:", error);
    return "No description available.";
  }
};

export const fetchEvolutionChain = async (id: any) => {
  const cacheKey = `evolution_${id}`;

  // Check in-memory cache
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  // Check local storage
  const cached = await storage.getEvolutionChain(id);
  if (cached) {
    cache.set(cacheKey, cached);
    return cached;
  }

  // Check if online
  const online = await isOnline();
  if (!online) {
    return null;
  }

  try {
    // First get species data to get evolution chain URL
    const speciesResponse = await fetch(`${BASE_URL}/pokemon-species/${id}`);
    const speciesData = await speciesResponse.json();

    // Get evolution chain
    const chainResponse = await fetch(speciesData.evolution_chain.url);
    const chainData = await chainResponse.json();

    // Parse evolution chain
    const evolutionChain = [];
    let currentStage = chainData.chain;

    while (currentStage) {
      const pokemonId = currentStage.species.url.split("/").slice(-2, -1)[0];

      // Fetch Pokemon details for image
      const pokemonResponse = await fetch(`${BASE_URL}/pokemon/${pokemonId}`);
      const pokemonData = await pokemonResponse.json();

      evolutionChain.push({
        id: parseInt(pokemonId),
        name: currentStage.species.name,
        image: pokemonData.sprites.other["official-artwork"].front_default,
        minLevel: currentStage.evolution_details[0]?.min_level || null,
        trigger: currentStage.evolution_details[0]?.trigger?.name || null,
      });

      currentStage = currentStage.evolves_to[0];
    }

    // Cache the result
    cache.set(cacheKey, evolutionChain);

    // Save to local storage
    await storage.saveEvolutionChain(id, evolutionChain);

    return evolutionChain;
  } catch (error) {
    console.error("Error fetching evolution chain:", error);
    return null;
  }
};
