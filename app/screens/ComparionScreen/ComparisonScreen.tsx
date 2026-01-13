import { fetchPokemonList } from "@/app/api/pokeapi";
import ComparisonCard from "@/app/components/ComparisonCard/ComparisonCard";
import PokemonCard from "@/app/components/PokemonCard/PokemonCard";
import { COLORS } from "@/app/constant/color";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function CompareScreen({
  route,
  navigation,
}: {
  route: any;
  navigation: any;
}) {
  const initialPokemon = route.params?.pokemon;
  type Pokemon = {
    id: number;
    name: string;
    stats?: { base_stat: number; stat: { name: string } }[];
    abilities?: string[];
    // Add other fields as needed
  };

  const [pokemon1, setPokemon1] = useState<Pokemon | null>(
    initialPokemon || null
  );
  const [pokemon2, setPokemon2] = useState<Pokemon | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [selectingSlot, setSelectingSlot] = useState<"left" | "right" | null>(
    null
  ); // 'left' or 'right'
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [filteredList, setFilteredList] = useState<Pokemon[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  console.log("Initial Pokemon in CompareScreen:", loading);
  useEffect(() => {
    loadPokemonList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = pokemonList.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toString().includes(searchQuery)
      );
      setFilteredList(filtered);
    } else {
      setFilteredList(pokemonList);
    }
  }, [searchQuery, pokemonList]);

  const loadPokemonList = async () => {
    if (pokemonList.length > 0) return;
    setLoading(true);
    try {
      const data = await fetchPokemonList(151, 0); // Load first 151 Pokemon
      setPokemonList(data.pokemon);
      setFilteredList(data.pokemon);
    } catch (error) {
      console.error("Error loading Pokemon list:", error);
    } finally {
      setLoading(false);
    }
  };

  const openPicker = (slot: any) => {
    setSelectingSlot(slot);
    setShowPicker(true);
    setSearchQuery("");
  };

  const selectPokemon = (pokemon: Pokemon) => {
    if (selectingSlot === "left") {
      setPokemon1(pokemon);
    } else {
      setPokemon2(pokemon);
    }
    setShowPicker(false);
  };

  const calculateStatTotal = (stats: { base_stat: number }[]) => {
    return stats?.reduce((total, stat) => total + stat.base_stat, 0) || 0;
  };

  const getStatComparison = (stat1: number, stat2: number) => {
    if (!stat1 || !stat2) return "equal";
    if (stat1 > stat2) return "higher";
    if (stat1 < stat2) return "lower";
    return "equal";
  };

  const renderStatComparison = () => {
    if (!pokemon1?.stats || !pokemon2?.stats) return null;

    const statNames = pokemon1.stats.map((s) => s.stat.name);

    return (
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Base Stats Comparison</Text>

        {statNames.map((statName, index) => {
          const stat1 = pokemon1.stats?.[index].base_stat;
          const stat2 = pokemon2.stats?.[index].base_stat;
          const comparison = getStatComparison(stat1 ?? 0, stat2 ?? 0);

          return (
            <View key={statName} style={styles.statComparisonRow}>
              <View style={styles.statLeft}>
                <Text
                  style={[
                    styles.statValue,
                    comparison === "higher" && styles.statHigher,
                  ]}
                >
                  {stat1}
                </Text>
              </View>

              <View style={styles.statCenter}>
                <Text style={styles.statName}>
                  {statName.replace("-", " ").toUpperCase()}
                </Text>
                <View style={styles.statBars}>
                  <View style={styles.statBarLeft}>
                    <View
                      style={[
                        styles.statBarFill,
                        { width: `${(stat1 ?? 1 / 255) * 100}%` },
                        comparison === "higher" && styles.statBarHigher,
                      ]}
                    />
                  </View>
                  <View style={styles.statBarRight}>
                    <View
                      style={[
                        styles.statBarFill,
                        { width: `${(stat2 ?? 1 / 255) * 100}%` },
                        comparison === "lower" && styles.statBarHigher,
                      ]}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.statRight}>
                <Text
                  style={[
                    styles.statValue,
                    comparison === "lower" && styles.statHigher,
                  ]}
                >
                  {stat2}
                </Text>
              </View>
            </View>
          );
        })}

        <View style={styles.totalStats}>
          <View style={styles.totalLeft}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text
              style={[
                styles.totalValue,
                calculateStatTotal(pokemon1.stats) >
                  calculateStatTotal(pokemon2.stats) && styles.statHigher,
              ]}
            >
              {calculateStatTotal(pokemon1.stats)}
            </Text>
          </View>
          <View style={styles.totalRight}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text
              style={[
                styles.totalValue,
                calculateStatTotal(pokemon2.stats) >
                  calculateStatTotal(pokemon1.stats) && styles.statHigher,
              ]}
            >
              {calculateStatTotal(pokemon2.stats)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderAbilityComparison = () => {
    if (!pokemon1?.abilities || !pokemon2?.abilities) return null;

    return (
      <View style={styles.abilitiesSection}>
        <Text style={styles.sectionTitle}>Abilities</Text>
        <View style={styles.abilitiesRow}>
          <View style={styles.abilitiesLeft}>
            {pokemon1.abilities.map((ability, index) => (
              <View key={index} style={styles.abilityBadge}>
                <Text style={styles.abilityText}>{ability}</Text>
              </View>
            ))}
          </View>
          <View style={styles.abilitiesRight}>
            {pokemon2.abilities.map((ability, index) => (
              <View key={index} style={styles.abilityBadge}>
                <Text style={styles.abilityText}>{ability}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.cardsContainer}>
          <TouchableOpacity
            style={styles.cardWrapper}
            onPress={() => openPicker("left")}
            disabled={!!pokemon1}
          >
            <ComparisonCard
              pokemon={pokemon1}
              onRemove={pokemon1 ? () => setPokemon1(null) : () => {}}
              side="left"
            />
          </TouchableOpacity>

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <TouchableOpacity
            style={styles.cardWrapper}
            onPress={() => openPicker("right")}
            disabled={!!pokemon2}
          >
            <ComparisonCard
              pokemon={pokemon2}
              onRemove={pokemon2 ? () => setPokemon2(null) : () => {}}
              side="right"
            />
          </TouchableOpacity>
        </View>

        {pokemon1 && pokemon2 && (
          <>
            {renderStatComparison()}
            {renderAbilityComparison()}
          </>
        )}

        {(!pokemon1 || !pokemon2) && (
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>
              {!pokemon1 && !pokemon2
                ? "Tap the cards above to select Pokemon to compare"
                : "Select another Pokemon to start comparison"}
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showPicker}
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Pokemon</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowPicker(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or number..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#999"
            />
          </View>

          <FlatList
            data={filteredList}
            renderItem={({ item }) => (
              <PokemonCard pokemon={item} onPress={selectPokemon} />
            )}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.listContainer}
          />
        </View>
      </Modal>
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
  cardsContainer: {
    flexDirection: "row",
    padding: 15,
    alignItems: "center",
  },
  cardWrapper: {
    flex: 1,
  },
  vsContainer: {
    width: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  vsText: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  instructionContainer: {
    padding: 30,
    alignItems: "center",
  },
  instructionText: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 24,
  },
  statsSection: {
    padding: 15,
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 15,
    textAlign: "center",
  },
  statComparisonRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
  },
  statLeft: {
    width: 50,
    alignItems: "flex-end",
  },
  statCenter: {
    flex: 1,
    paddingHorizontal: 10,
  },
  statRight: {
    width: 50,
    alignItems: "flex-start",
  },
  statName: {
    fontSize: 11,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: 5,
    textTransform: "capitalize",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  statHigher: {
    color: COLORS.primary,
  },
  statBars: {
    flexDirection: "row",
    gap: 5,
  },
  statBarLeft: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
    transform: [{ scaleX: -1 }],
  },
  statBarRight: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  statBarFill: {
    height: "100%",
    backgroundColor: COLORS.textLight,
    borderRadius: 4,
  },
  statBarHigher: {
    backgroundColor: COLORS.primary,
  },
  totalStats: {
    flexDirection: "row",
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
  },
  totalLeft: {
    flex: 1,
    alignItems: "center",
  },
  totalRight: {
    flex: 1,
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 5,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
  },
  abilitiesSection: {
    padding: 15,
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
  },
  abilitiesRow: {
    flexDirection: "row",
    gap: 10,
  },
  abilitiesLeft: {
    flex: 1,
    gap: 8,
  },
  abilitiesRight: {
    flex: 1,
    gap: 8,
  },
  abilityBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
  abilityText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    backgroundColor: COLORS.primary,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.white,
  },
  closeButton: {
    position: "absolute",
    right: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "bold",
  },
  searchContainer: {
    padding: 15,
    backgroundColor: COLORS.primary,
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
  },
  listContainer: {
    padding: 10,
  },
});
