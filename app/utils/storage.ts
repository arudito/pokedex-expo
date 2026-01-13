import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  POKEMON_LIST: "pokemon_list",
  POKEMON_DETAIL: "pokemon_detail_",
  EVOLUTION_CHAIN: "evolution_chain_",
  LAST_UPDATE: "last_update",
  OFFSET: "offset",
};

// Cache expiry time (24 hours)
const CACHE_EXPIRY = 24 * 60 * 60 * 1000;

export const storage = {
  // Save Pokemon list
  savePokemonList: async (pokemon: any[], offset: number) => {
    try {
      await AsyncStorage.setItem(KEYS.POKEMON_LIST, JSON.stringify(pokemon));
      await AsyncStorage.setItem(KEYS.OFFSET, offset.toString());
      await AsyncStorage.setItem(KEYS.LAST_UPDATE, Date.now().toString());
    } catch (error) {
      console.error("Error saving Pokemon list:", error);
    }
  },

  // Get Pokemon list
  getPokemonList: async () => {
    try {
      const data = await AsyncStorage.getItem(KEYS.POKEMON_LIST);
      const offset = await AsyncStorage.getItem(KEYS.OFFSET);
      const lastUpdate = await AsyncStorage.getItem(KEYS.LAST_UPDATE);

      if (!data || !lastUpdate) return null;

      // Check if cache is expired
      const isExpired = Date.now() - parseInt(lastUpdate) > CACHE_EXPIRY;
      if (isExpired) return null;

      return {
        pokemon: JSON.parse(data),
        offset: parseInt(offset ?? "0") || 0,
      };
    } catch (error) {
      console.error("Error getting Pokemon list:", error);
      return null;
    }
  },

  // Save Pokemon detail
  savePokemonDetail: async (id: number, detail: any) => {
    try {
      await AsyncStorage.setItem(
        KEYS.POKEMON_DETAIL + id,
        JSON.stringify(detail)
      );
    } catch (error) {
      console.error("Error saving Pokemon detail:", error);
    }
  },

  // Get Pokemon detail
  getPokemonDetail: async (id: number) => {
    try {
      const data = await AsyncStorage.getItem(KEYS.POKEMON_DETAIL + id);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting Pokemon detail:", error);
      return null;
    }
  },

  // Save Evolution chain
  saveEvolutionChain: async (id: number, chain: any) => {
    try {
      await AsyncStorage.setItem(
        KEYS.EVOLUTION_CHAIN + id,
        JSON.stringify(chain)
      );
    } catch (error) {
      console.error("Error saving evolution chain:", error);
    }
  },

  // Get Evolution chain
  getEvolutionChain: async (id: number) => {
    try {
      const data = await AsyncStorage.getItem(KEYS.EVOLUTION_CHAIN + id);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting evolution chain:", error);
      return null;
    }
  },

  // Clear all cache
  clearCache: async () => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error("Error clearing cache:", error);
    }
  },
};
