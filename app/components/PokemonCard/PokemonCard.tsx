import { COLORS, TYPE_COLORS } from "@/app/constant/color";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PokemonCard({
  pokemon,
  onPress,
}: {
  pokemon: any;
  onPress: (pokemon: any) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(pokemon)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.pokedexNumber}>
          #{String(pokemon.id).padStart(3, "0")}
        </Text>
      </View>
      <Image source={{ uri: pokemon.image }} style={styles.pokemonImage} />
      <Text style={styles.pokemonName}>{pokemon.name.toUpperCase()}</Text>
      <View style={styles.typesContainer}>
        {pokemon.types.map((type: string) => (
          <View
            key={type}
            style={[
              styles.typeBadge,
              {
                backgroundColor: TYPE_COLORS[type as keyof typeof TYPE_COLORS],
              },
            ]}
          >
            <Text style={styles.typeText}>{type.toUpperCase()}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    margin: 5,
    padding: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  cardHeader: {
    width: "100%",
    alignItems: "flex-end",
  },
  pokedexNumber: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.textLight,
  },
  pokemonImage: {
    width: 120,
    height: 120,
    marginVertical: 10,
  },
  pokemonName: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
  },
  typesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  typeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "bold",
  },
});
