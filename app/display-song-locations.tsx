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
import { ActivityIndicator, Button, Text, View } from "react-native";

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
    <View>
      <Text>{title}:</Text>
      {songLocationsQuery.isLoading ? (
        <ActivityIndicator size="small" />
      ) : songLocationsQuery.isError ? (
        <Text>Failed to load song locations.</Text>
      ) : songLocationsQuery.data?.length ? (
        songLocationsQuery.data.map((row: any) => (
          <Text key={row.id}>
            {row.name} - {row.city}, {row.state}
          </Text>
        ))
      ) : (
        <Text>No locations found.</Text>
      )}
      <View>
        <Link
          href={{ pathname: "/add-location", params: { songId: songId } }}
          asChild
        >
          <Button title="Add a location that has this song" />
        </Link>
      </View>
    </View>
  );
}
