import { COLORS } from "@/app/constant/color";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function EvolutionChain({
  chain,
  onPokemonPress,
}: {
  chain: any[];
  onPokemonPress: (id: number) => void;
}) {
  if (!chain || chain.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Evolution Chain</Text>
      <View style={styles.chainContainer}>
        {chain.map((evolution, index) => (
          <React.Fragment key={evolution.id}>
            <TouchableOpacity
              style={styles.evolutionItem}
              onPress={() => onPokemonPress(evolution.id)}
            >
              <Image
                source={{ uri: evolution.image }}
                style={styles.evolutionImage}
              />
              <Text style={styles.evolutionName}>
                {evolution.name.toUpperCase()}
              </Text>
              <Text style={styles.evolutionNumber}>
                #{String(evolution.id).padStart(3, "0")}
              </Text>
              {evolution.minLevel && (
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>Lv. {evolution.minLevel}</Text>
                </View>
              )}
            </TouchableOpacity>

            {index < chain.length - 1 && (
              <View style={styles.arrow}>
                <Text style={styles.arrowText}>→</Text>
              </View>
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 15,
  },
  chainContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  evolutionItem: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    minWidth: 100,
  },
  evolutionImage: {
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  evolutionName: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "center",
  },
  evolutionNumber: {
    fontSize: 10,
    color: COLORS.textLight,
    marginTop: 2,
  },
  levelBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 8,
  },
  levelText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "bold",
  },
  arrow: {
    marginHorizontal: 10,
  },
  arrowText: {
    fontSize: 24,
    color: COLORS.textLight,
    fontWeight: "bold",
  },
});
