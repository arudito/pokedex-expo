import { ALL_TYPES, COLORS, TYPE_COLORS } from "@/app/constant/color";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function TypeFilter({
  selectedType,
  onSelectType,
  showFilter,
  onToggleFilter,
  onClear,
  hasActiveFilters,
}: {
  selectedType: string | null;
  onSelectType: (type: string) => void;
  showFilter: boolean;
  onToggleFilter: () => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}) {
  return (
    <View>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            selectedType && styles.filterButtonActive,
          ]}
          onPress={onToggleFilter}
        >
          <Text style={styles.filterButtonText}>
            {selectedType
              ? `Type: ${selectedType.toUpperCase()}`
              : "Filter by Type"}
          </Text>
        </TouchableOpacity>

        {hasActiveFilters && (
          <TouchableOpacity style={styles.clearButton} onPress={onClear}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {showFilter && (
        <ScrollView
          horizontal
          style={styles.typeScroll}
          showsHorizontalScrollIndicator={false}
        >
          {ALL_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeBadge,
                {
                  backgroundColor:
                    TYPE_COLORS[type as keyof typeof TYPE_COLORS],
                },
                selectedType === type && styles.typeBadgeSelected,
              ]}
              onPress={() => onSelectType(type)}
            >
              <Text style={styles.typeText}>{type.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  filterButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: COLORS.secondary,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  clearButton: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },
  typeScroll: {
    marginTop: 10,
  },
  typeBadge: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 8,
  },
  typeBadgeSelected: {
    borderWidth: 3,
    borderColor: COLORS.secondary,
  },
  typeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "bold",
  },
});
