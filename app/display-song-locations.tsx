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
    lineHeight: 21,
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

export default function DisplaySongLocations() {
  const { songId, title } = useLocalSearchParams<{
    songId?: string;
    title?: string;
  }>();
  const selectedSongId = songId ?? "";

  const songLocationsQuery = useQuery({
    queryKey: ["songLocationsBySong", selectedSongId],
    enabled: selectedSongId.length > 0,
    queryFn: async () => {
      const songLocationsQueryRef = query(
        collection(db, "songLocations"),
        where("songId", "==", selectedSongId),
      );
      const songLocationsSnapshot = await getDocs(songLocationsQueryRef);

      const uniqueLocationIds = Array.from(
        new Set(
          songLocationsSnapshot.docs
            .map((doc: any) => doc.data().locationId)
            .filter(Boolean),
        ),
      );

      if (!uniqueLocationIds.length) {
        return [];
      }

      const idChunks = chunkArray(uniqueLocationIds, 30);
      const karaokeLocationSnapshots = await Promise.all(
        idChunks.map((ids) =>
          getDocs(
            query(
              collection(db, "karaokeLocations"),
              where(documentId(), "in", ids),
            ),
          ),
        ),
      );

      return karaokeLocationSnapshots.flatMap((snapshot: any) =>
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
              <Text style={styles.title}>{title || "Song Locations"}</Text>
              <Text style={styles.subtitle}>
                Places where this track is listed
              </Text>
              {songLocationsQuery.isLoading ? (
                <ActivityIndicator size="small" color="#ffe66d" />
              ) : songLocationsQuery.isError ? (
                <Text style={styles.stateText}>
                  Failed to load song locations.
                </Text>
              ) : songLocationsQuery.data?.length ? (
                songLocationsQuery.data.map((row: any) => (
                  <View key={row.id} style={styles.rowCard}>
                    <Text style={styles.rowText}>
                      {row.name} - {row.city}, {row.state}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.stateText}>No locations found.</Text>
              )}
            </View>
            <Link
              href={{ pathname: "/add-location", params: { songId: songId } }}
              asChild
            >
              <Pressable style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>
                  Add a Location with this Song
                </Text>
              </Pressable>
            </Link>
          </>
        )}
      />
    </SafeAreaView>
  );
}
