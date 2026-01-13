import { COLORS, TYPE_COLORS } from "@/app/constant/color";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ComparisonCard({
  pokemon,
  onRemove,
  side,
}: {
  pokemon: any;
  onRemove: () => void;
  side: "left" | "right";
}) {
  if (!pokemon) {
    return (
      <View
        style={[
          styles.emptyCard,
          side === "left" ? styles.leftCard : styles.rightCard,
        ]}
      >
        <Text style={styles.emptyText}>Select a Pokemon</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        side === "left" ? styles.leftCard : styles.rightCard,
      ]}
    >
      {onRemove && (
        <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
          <Text style={styles.removeText}>✕</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.number}>#{String(pokemon.id).padStart(3, "0")}</Text>
      <Image source={{ uri: pokemon.image }} style={styles.image} />
      <Text style={styles.name}>{pokemon.name.toUpperCase()}</Text>

      <View style={styles.types}>
        {pokemon.types?.map((type: any) => (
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

      <View style={styles.info}>
        <Text style={styles.infoText}>Height: {pokemon.height / 10}m</Text>
        <Text style={styles.infoText}>Weight: {pokemon.weight / 10}kg</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    alignItems: "center",
    minHeight: 300,
  },
  leftCard: {
    marginRight: 5,
  },
  rightCard: {
    marginLeft: 5,
  },
  emptyCard: {
    flex: 1,
    backgroundColor: COLORS.border,
    borderRadius: 15,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 300,
    borderWidth: 2,
    borderColor: COLORS.textLight,
    borderStyle: "dashed",
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: 16,
  },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  removeText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  number: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.textLight,
    marginBottom: 5,
  },
  image: {
    width: 120,
    height: 120,
    marginVertical: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 10,
  },
  types: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    marginBottom: 10,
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
  info: {
    alignItems: "center",
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginVertical: 2,
  },
});
