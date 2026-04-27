import { db } from "@/utils/firebase";
import {
  collection,
  documentId,
  getDocs,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#120a24",
  },
  container: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#3e266c",
    backgroundColor: "#1a0f33",
    padding: 16,
    gap: 10,
    marginBottom: 8,
  },
  title: {
    color: "#ffe66d",
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    color: "#d8c7ff",
    fontSize: 14,
  },
  rowCard: {
    borderWidth: 1,
    borderColor: "#503388",
    borderRadius: 12,
    backgroundColor: "#24133f",
    padding: 12,
  },
  rowText: {
    color: "#f9f3ff",
    fontSize: 15,
  },
  stateText: {
    color: "#d8c7ff",
  },
  ctaButton: {
    borderRadius: 14,
    backgroundColor: "#ffe66d",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaButtonText: {
    color: "#2f1b53",
    fontWeight: "800",
    fontSize: 15,
  },
});

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export default function DisplayLocationSongs() {
  const { locationId, locationName } = useLocalSearchParams<{
    locationId?: string;
    locationName?: string;
  }>();
  const selectedLocationId = locationId ?? "";

  const locationSongsQuery = useQuery({
    queryKey: ["locationSongsByLocation", selectedLocationId],
    enabled: selectedLocationId.length > 0,
    queryFn: async () => {
      const songLocationsQueryRef = query(
        collection(db, "songLocations"),
        where("locationId", "==", selectedLocationId),
      );
      const songLocationsSnapshot = await getDocs(songLocationsQueryRef);

      const uniqueSongIds = Array.from(
        new Set(
          songLocationsSnapshot.docs
            .map((doc: any) => doc.data().songId)
            .filter(Boolean),
        ),
      );

      if (!uniqueSongIds.length) {
        return [];
      }

      const idChunks = chunkArray(uniqueSongIds, 30);
      const songsSnapshots = await Promise.all(
        idChunks.map((ids) =>
          getDocs(
            query(collection(db, "songs"), where(documentId(), "in", ids)),
          ),
        ),
      );

      return songsSnapshots.flatMap((snapshot: any) =>
        snapshot.docs.map((doc: any) => ({
          id: doc.id,
          ...doc.data(),
        })),
      );
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={["content"]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.container}
        renderItem={() => (
          <>
            <View style={styles.card}>
              <Text style={styles.title}>
                {locationName || "Location Songs"}
              </Text>
              <Text style={styles.subtitle}>
                Songs currently available here
              </Text>
              {locationSongsQuery.isLoading ? (
                <ActivityIndicator size="small" color="#ffe66d" />
              ) : locationSongsQuery.isError ? (
                <Text style={styles.stateText}>
                  Failed to load location songs.
                </Text>
              ) : locationSongsQuery.data?.length ? (
                locationSongsQuery.data.map((row: any) => (
                  <View key={row.id} style={styles.rowCard}>
                    <Text style={styles.rowText}>
                      {row.title} - {row.artist}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.stateText}>No songs found.</Text>
              )}
            </View>
            <Link
              href={{
                pathname: "/add-song",
                params: { locationId: locationId },
              }}
              asChild
            >
              <Pressable style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>Add Song to Location</Text>
              </Pressable>
            </Link>
          </>
        )}
      />
    </SafeAreaView>
  );
}
