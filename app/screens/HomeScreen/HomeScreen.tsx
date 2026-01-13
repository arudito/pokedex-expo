import { fetchPokemonList } from "@/app/api/pokeapi";
import PokemonCard from "@/app/components/PokemonCard/PokemonCard";
import SearchBar from "@/app/components/SearchBar/SearchBar";
import TypeFilter from "@/app/components/TypeFilter/TypeFilter";
import { COLORS } from "@/app/constant/color";
import * as Network from "expo-network";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function HomeScreen({ navigation }: { navigation: any }) {
  type Pokemon = {
    id: number;
    name: string;
    types: string[];
    // add other relevant fields if needed
  };

  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [showTypeFilter, setShowTypeFilter] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const LIMIT = 50;

  // Check network status
  useEffect(() => {
    checkNetworkStatus();
    const interval = setInterval(checkNetworkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkNetworkStatus = async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      setIsOffline(
        !networkState.isConnected || !networkState.isInternetReachable
      );
    } catch {
      setIsOffline(true);
    }
  };

  const loadPokemon = async (isRefresh = false) => {
    if (loading || (!hasMore && !isRefresh)) return;
    setLoading(true);

    try {
      const currentOffset = isRefresh ? 0 : offset;
      const data = await fetchPokemonList(LIMIT, currentOffset);

      if (isRefresh) {
        setPokemon(data.pokemon);
        setOffset(LIMIT);
      } else {
        setPokemon((prev) => [...prev, ...data.pokemon]);
        setOffset((prev) => prev + LIMIT);
      }

      setHasMore(data.hasMore);
      setFromCache(data.fromCache);
    } catch (error) {
      console.error("Error loading Pokemon:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setOffset(0);
    setHasMore(true);
    loadPokemon(true);
  };

  useEffect(() => {
    loadPokemon();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let result = pokemon;

    if (searchQuery) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toString().includes(searchQuery)
      );
    }

    if (selectedType) {
      result = result.filter((p) => p.types.includes(selectedType));
    }

    setFilteredPokemon(result);
  }, [pokemon, searchQuery, selectedType]);

  const handleTypeSelect = (type: string) => {
    setSelectedType(selectedType === type ? "" : type);
    setShowTypeFilter(false);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("");
  };

  const handlePokemonPress = (poke: any) => {
    navigation.navigate("Detail", { pokemon: poke });
  };

  const renderPokemonCard = useCallback(
    ({ item }: { item: any }) => (
      <PokemonCard pokemon={item} onPress={handlePokemonPress} />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {(isOffline || fromCache) && (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>
              {isOffline ? "📴 Offline Mode" : "💾 Cached Data"}
            </Text>
          </View>
        )}

        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <View style={styles.pokeball}>
              <View style={styles.pokeballTop} />
              <View style={styles.pokeballCenter} />
              <View style={styles.pokeballBottom} />
            </View>
            <Text style={styles.title}>POKÉDEX</Text>
          </View>
        </View>

        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <TypeFilter
          selectedType={selectedType}
          onSelectType={handleTypeSelect}
          showFilter={showTypeFilter}
          onToggleFilter={() => setShowTypeFilter(!showTypeFilter)}
          onClear={clearFilters}
          hasActiveFilters={!!(searchQuery || selectedType)}
        />
      </View>

      <FlatList
        data={filteredPokemon}
        renderItem={renderPokemonCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        onEndReached={() => loadPokemon(false)}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 10,
    paddingBottom: 15,
    paddingHorizontal: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  offlineBanner: {
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },
  offlineText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pokeball: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: COLORS.white,
    marginRight: 10,
    overflow: "hidden",
  },
  pokeballTop: {
    width: "100%",
    height: "50%",
    backgroundColor: COLORS.white,
  },
  pokeballCenter: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.text,
    top: 14,
    left: 11,
  },
  pokeballBottom: {
    width: "100%",
    height: "50%",
    backgroundColor: COLORS.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.white,
    letterSpacing: 2,
  },
  listContainer: {
    padding: 10,
  },
  footer: {
    paddingVertical: 20,
  },
});
