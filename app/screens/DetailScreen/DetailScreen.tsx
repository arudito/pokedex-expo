import {
  fetchEvolutionChain,
  fetchPokemonDescription,
} from "@/app/api/pokeapi";
import EvolutionChain from "@/app/components/EvolutionChain/EvolutionChain";
import { COLORS, TYPE_COLORS } from "@/app/constant/color";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
const BASE_URL = "https://pokeapi.co/api/v2";

export default function DetailScreen({
  route,
  navigation,
}: {
  route: any;
  navigation: any;
}) {
  const { pokemon } = route.params;
  const [pokemonData, setPokemonData] = useState(pokemon);
  const [description, setDescription] = useState("");
  const [evolutionChain, setEvolutionChain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingFullData, setLoadingFullData] = useState(false);

  // This effect runs when pokemon.id changes (including on navigation)
  useEffect(() => {
    loadPokemonData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pokemon.id]);

  // Fetch full Pokemon data if incomplete (from evolution navigation)
  useEffect(() => {
    const fetchFullPokemonData = async () => {
      // Check if we have complete Pokemon data
      if (!pokemon.types || !pokemon.stats || !pokemon.abilities) {
        setLoadingFullData(true);
        try {
          const response = await fetch(`${BASE_URL}/pokemon/${pokemon.id}`);
          const details = await response.json();

          const fullData = {
            id: details.id,
            name: details.name,
            image: details.sprites.other["official-artwork"].front_default,
            types: details.types.map((t: any) => t.type.name),
            height: details.height,
            weight: details.weight,
            abilities: details.abilities.map((a: any) => a.ability.name),
            stats: details.stats,
          };

          setPokemonData(fullData);
        } catch (error) {
          console.error("Error fetching full Pokemon data:", error);
        } finally {
          setLoadingFullData(false);
        }
      }
    };

    fetchFullPokemonData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pokemon.id]);

  const loadPokemonData = async () => {
    setLoading(true);
    try {
      const [desc, chain] = await Promise.all([
        fetchPokemonDescription(pokemon.id),
        fetchEvolutionChain(pokemon.id),
      ]);
      setDescription(desc);
      setEvolutionChain(chain);
    } catch (error) {
      console.error("Error loading Pokemon data:", error);
      setDescription("No description available.");
    } finally {
      setLoading(false);
    }
  };

  const handleEvolutionPress = async (pokemonId: number) => {
    // Fetch basic Pokemon data before navigating
    try {
      const response = await fetch(`${BASE_URL}/pokemon/${pokemonId}`);
      const details = await response.json();

      const evolutionPokemon = {
        id: details.id,
        name: details.name,
        image: details.sprites.other["official-artwork"].front_default,
        types: details.types.map((t: any) => t.type.name),
        height: details.height,
        weight: details.weight,
        abilities: details.abilities.map((a: any) => a.ability.name),
        stats: details.stats,
      };

      // Use push to create a new screen in the stack
      navigation.push("Detail", {
        pokemon: evolutionPokemon,
      });
    } catch (error) {
      console.error("Error fetching evolution Pokemon:", error);
      alert("Failed to load Pokemon details");
    }
  };

  // Show loading screen if fetching full Pokemon data
  if (loadingFullData) {
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.content,
            { justifyContent: "center", alignItems: "center", flex: 1 },
          ]}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.description, { marginTop: 20 }]}>
            Loading Pokemon data...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerSpace} />

        <View style={styles.content}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailNumber}>
              #{String(pokemonData.id).padStart(3, "0")}
            </Text>
            <Text style={styles.detailName}>
              {pokemonData.name.toUpperCase()}
            </Text>
          </View>

          <Image
            source={{ uri: pokemonData.image }}
            style={styles.detailImage}
          />

          <View style={styles.detailTypes}>
            {pokemonData.types?.map((type: any) => (
              <View
                key={type}
                style={[
                  styles.detailTypeBadge,
                  {
                    backgroundColor:
                      TYPE_COLORS[type as keyof typeof TYPE_COLORS],
                  },
                ]}
              >
                <Text style={styles.detailTypeText}>{type.toUpperCase()}</Text>
              </View>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.description}>{description}</Text>

              <EvolutionChain
                chain={evolutionChain ?? []}
                onPokemonPress={handleEvolutionPress}
              />
            </>
          )}

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Height</Text>
              <Text style={styles.infoValue}>{pokemonData.height / 10} m</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Weight</Text>
              <Text style={styles.infoValue}>{pokemonData.weight / 10} kg</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Abilities</Text>
          <View style={styles.abilitiesContainer}>
            {pokemonData.abilities?.map((ability: any, index: number) => (
              <View key={index} style={styles.abilityBadge}>
                <Text style={styles.abilityText}>{ability}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Base Stats</Text>
          {pokemonData.stats?.map((stat: any) => (
            <View key={stat.stat.name} style={styles.statRow}>
              <Text style={styles.statName}>
                {stat.stat.name.replace("-", " ").toUpperCase()}
              </Text>
              <View style={styles.statBarContainer}>
                <View
                  style={[
                    styles.statBar,
                    { width: `${(stat.base_stat / 255) * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.statValue}>{stat.base_stat}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  headerSpace: {
    height: 80,
  },
  content: {
    padding: 20,
  },
  detailHeader: {
    alignItems: "center",
    marginBottom: 10,
  },
  detailNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.textLight,
  },
  detailName: {
    fontSize: 32,
    fontWeight: "bold",
    color: COLORS.text,
  },
  detailImage: {
    width: 250,
    height: 250,
    alignSelf: "center",
  },
  detailTypes: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 20,
  },
  detailTypeBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 15,
  },
  detailTypeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  description: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
  },
  infoItem: {
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 10,
    marginBottom: 15,
  },
  abilitiesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 30,
  },
  abilityBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
  },
  abilityText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 10,
  },
  statName: {
    width: 120,
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  statBarContainer: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    marginHorizontal: 10,
    overflow: "hidden",
  },
  statBar: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 5,
  },
  statValue: {
    width: 40,
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "right",
  },
});
