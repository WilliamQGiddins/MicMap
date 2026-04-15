import { db } from "@/utils/firebase";
import {
  collection,
  getDocs,
  query,
  where,
} from "@react-native-firebase/firestore";
import { Picker } from "@react-native-picker/picker";
import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Button,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import "setimmediate";

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 40,
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
  },
  picker: {
    width: 120,
    height: 40,
  },
  buttonWrap: {
    width: 90,
  },
  resultsContainer: {
    marginTop: 16,
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  resultText: {
    fontSize: 16,
  },
  resultCard: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
  },
  view: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

// async function getSongLocationsByLocationId(locationId: string) {
//   const q = query(
//     collection(db, "songLocations").where("locationId", "==", locationId),
//   );
//   const snapshot = await getDocs(q);
//   return snapshot.docs.map((doc: any) => ({
//     id: doc.id,
//     ...doc.data(),
//   }));

//   //GET ALL docs in a table
//     db.collection("karaokeLocations")
//     .get()
//     .then((querySnapshot) => {
//       querySnapshot.forEach((doc: any) => {
//         console.log(doc);
//         console.log(doc.id);
//         queryDoc = doc.id;
//       });
//     });
// }

export default function Index() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSearch, setSelectedSearch] = useState("location");
  const [submittedSearchTerm, setSubmittedSearchTerm] = useState("");
  const [submittedSearchType, setSubmittedSearchType] = useState("location");

  const searchQuery = useQuery({
    queryKey: ["search", submittedSearchType, submittedSearchTerm],
    enabled: submittedSearchTerm.trim().length > 0,
    queryFn: async () => {
      const table =
        submittedSearchType === "location" ? "karaokeLocations" : "songs";
      const searchField = submittedSearchType === "location" ? "name" : "title";

      const q = query(
        collection(db, table),
        where(searchField, ">=", submittedSearchTerm),
        where(searchField, "<=", submittedSearchTerm + "\uf8ff"),
      );
      const snapshot = await getDocs(q);

      return snapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      }));
    },
  });

  const handleSearch = () => {
    setSubmittedSearchType(selectedSearch);
    setSubmittedSearchTerm(searchTerm.trim());
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <View style={styles.searchRow}>
          <Picker
            style={styles.picker}
            selectedValue={selectedSearch}
            onValueChange={(selected) => setSelectedSearch(selected)}
          >
            <Picker.Item label="Location" value="location" />
            <Picker.Item label="Song" value="song" />
          </Picker>
          <TextInput
            style={styles.input}
            placeholder={`Search karaoke ${selectedSearch}`}
            value={searchTerm}
            onChangeText={(newValue) => setSearchTerm(newValue)}
          />
          <View style={styles.buttonWrap}>
            <Button
              title="Search"
              disabled={searchTerm.length === 0}
              onPress={handleSearch}
            />
          </View>
        </View>
        <View style={styles.resultsContainer}>
          {searchQuery.isLoading ? (
            <ActivityIndicator size="small" />
          ) : searchQuery.isError ? (
            <Text>Failed to load results.</Text>
          ) : searchQuery.data?.length ? (
            searchQuery.data.map((row: any) => (
              <Link
                key={row.id}
                href={{
                  pathname:
                    submittedSearchType === "location"
                      ? "/display-locations-songs"
                      : "/display-song-locations",
                  params:
                    submittedSearchType === "location"
                      ? { locationId: row.id, locationName: row.name }
                      : { songId: row.id, title: row.title },
                }}
                asChild
              >
                <Pressable style={styles.resultCard}>
                  <Text style={styles.resultText}>
                    {submittedSearchType === "location" ? row.name : row.title}
                  </Text>
                </Pressable>
              </Link>
            ))
          ) : submittedSearchTerm.length > 0 ? (
            <Text>No results</Text>
          ) : null}
        </View>
        <Link href="/add-song" asChild>
          <Button title="Add Song" />
        </Link>
        <Link href="/add-location" asChild>
          <Button title="Add Location" />
        </Link>
      </View>
    </SafeAreaView>
  );
}
