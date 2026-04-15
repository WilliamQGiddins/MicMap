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
    <View>
      <Text>{locationName}:</Text>
      {locationSongsQuery.isLoading ? (
        <ActivityIndicator size="small" />
      ) : locationSongsQuery.isError ? (
        <Text>Failed to load location songs.</Text>
      ) : locationSongsQuery.data?.length ? (
        locationSongsQuery.data.map((row: any) => (
          <Text key={row.id}>
            {row.title}
            {row.artist ? ` — ${row.artist}` : ""}
          </Text>
        ))
      ) : (
        <Text>No songs found.</Text>
      )}
      <View>
        <Link
          href={{ pathname: "/add-song", params: { locationId: locationId } }}
          asChild
        >
          <Button title="Add Song to Location" />
        </Link>
      </View>
    </View>
  );
}
