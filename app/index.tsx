import { selectableStates } from "@/constants/selectableStates";
import { db } from "@/utils/firebase";
import {
  collection,
  getDocs,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useQuery } from "@tanstack/react-query";
import Constants from "expo-constants";
import { Link } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from "react-native-google-mobile-ads";
import { SafeAreaView } from "react-native-safe-area-context";

import "setimmediate";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#120a24",
  },
  container: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  heroCard: {
    backgroundColor: "#1a0f33",
    borderColor: "#3e266c",
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 8,
    marginBottom: 8,
  },
  heroTitle: {
    color: "#ffe66d",
    fontSize: 27,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: "#d8c7ff",
    fontSize: 14,
    lineHeight: 20,
  },
  searchRow: {
    backgroundColor: "#1a0f33",
    borderColor: "#3e266c",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    zIndex: 2000,
    marginBottom: 8,
  },
  searchLabel: {
    color: "#ffe66d",
    fontSize: 13,
    fontWeight: "700",
  },
  stateDropdownWrap: {
    width: "100%",
    zIndex: 3000,
  },
  stateDropdown: {
    minHeight: 44,
    borderColor: "#503388",
    borderRadius: 12,
    backgroundColor: "#24133f",
  },
  stateDropdownContainer: {
    borderColor: "#503388",
    backgroundColor: "#1e1139",
  },
  dropdownText: {
    color: "#f9f3ff",
  },
  dropdownPlaceholder: {
    color: "#bca4e8",
  },
  resultsContainer: {
    backgroundColor: "#1a0f33",
    borderColor: "#3e266c",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    color: "#ffe66d",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  resultText: {
    color: "#f9f3ff",
    fontSize: 15,
    lineHeight: 22,
  },
  resultCard: {
    borderWidth: 1,
    borderColor: "#503388",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#24133f",
  },
  emptyText: {
    color: "#d8c7ff",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: "#ffe66d",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    color: "#2f1b53",
    fontWeight: "800",
    fontSize: 15,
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
  // const [searchTerm, setSearchTerm] = useState("");
  // const [selectedSearch, setSelectedSearch] = useState("location");
  // const [submittedSearchTerm, setSubmittedSearchTerm] = useState("");
  //const [submittedSearchType, setSubmittedSearchType] = useState("location");
  const submittedSearchType = "location";
  const [stateOpen, setStateOpen] = useState(false);
  const [state, setState] = useState("");

  const adUnitId = __DEV__
    ? TestIds.BANNER
    : Platform.select({
        android: Constants.expoConfig?.extra?.ads?.bannerAndroid,
        ios: Constants.expoConfig?.extra?.ads?.bannerIos,
      }) || TestIds.BANNER;

  // const searchQuery = useQuery({
  //   queryKey: ["search", submittedSearchType, submittedSearchTerm],
  //   enabled: submittedSearchTerm.trim().length > 0,
  //   queryFn: async () => {
  //     const table =
  //       submittedSearchType === "location" ? "karaokeLocations" : "songs";
  //     const searchField = submittedSearchType === "location" ? "name" : "title";

  //     const q = query(
  //       collection(db, table),
  //       where(searchField, ">=", submittedSearchTerm),
  //       where(searchField, "<=", submittedSearchTerm + "\uf8ff"),
  //     );
  //     const snapshot = await getDocs(q);

  //     return snapshot.docs.map((doc: any) => ({
  //       id: doc.id,
  //       ...doc.data(),
  //     }));
  //   },
  // });

  const filterQuery = useQuery({
    queryKey: ["filter", submittedSearchType, state],
    enabled: state.length > 0,
    queryFn: async () => {
      const table =
        submittedSearchType === "location" ? "karaokeLocations" : "songs";
      const searchField =
        submittedSearchType === "location" ? "state" : "title";

      const q = query(
        collection(db, table),
        where(searchField, ">=", state),
        where(searchField, "<=", state + "\uf8ff"),
      );
      const snapshot = await getDocs(q);

      return snapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      }));
    },
  });

  // const handleSearch = () => {
  //   setSubmittedSearchType(selectedSearch);
  //   setSubmittedSearchTerm(searchTerm.trim());
  // };

  return (
    <SafeAreaView style={styles.safeArea}>
      <BannerAd
        unitId={adUnitId || ""}
        size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      />
      <FlatList
        data={["content"]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.container}
        renderItem={() => (
          <>
            <View style={styles.heroCard}>
              <Text style={styles.heroTitle}>MicMap</Text>
              <Text style={styles.heroSubtitle}>
                Discover where your favorite tracks are available and grow the
                karaoke scene in your city.
              </Text>
            </View>
            {/* <Picker
            style={styles.picker}
            selectedValue={selectedSearch}
            onValueChange={(selected) => setSelectedSearch(selected)}
          >
            <Picker.Item label="Location Name" value="location" />
            <Picker.Item label="Song" value="song" />
          </Picker>
          <TextInput
            style={styles.input}
            placeholder={`Search karaoke ${selectedSearch}`}
            value={searchTerm}
            onChangeText={(newValue) => setSearchTerm(newValue)}
          /> */}
            <View style={styles.searchRow}>
              <Text style={styles.searchLabel}>Search venues by state</Text>
              <DropDownPicker
                open={stateOpen}
                setOpen={setStateOpen}
                value={state}
                setValue={setState}
                items={selectableStates}
                style={styles.stateDropdown}
                textStyle={styles.dropdownText}
                placeholderStyle={styles.dropdownPlaceholder}
                dropDownContainerStyle={styles.stateDropdownContainer}
                zIndex={3000}
                zIndexInverse={1000}
                containerStyle={styles.stateDropdownWrap}
                placeholder="Select a state"
                listMode="SCROLLVIEW"
              />
            </View>
            {/* <View style={styles.buttonWrap}>
            <Button
              title="Search"
              disabled={searchTerm.length === 0 || state.length === 0}
              onPress={handleSearch}
            />
          </View> */}
            <View style={styles.resultsContainer}>
              <Text style={styles.sectionTitle}>Results</Text>
              {filterQuery.isLoading ? (
                <ActivityIndicator size="small" color="#ffe66d" />
              ) : filterQuery.isError ? (
                <Text style={styles.emptyText}>Failed to load results.</Text>
              ) : filterQuery.data?.length ? (
                filterQuery.data.map((row: any) => (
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
                        {submittedSearchType === "location"
                          ? `${row.name} - ${row.address} - ${row.city} - ${row.zip}`
                          : row.title}
                      </Text>
                    </Pressable>
                  </Link>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  No results yet. Pick a state.
                </Text>
              )}
            </View>
            <View style={styles.actionRow}>
              <Link href="/add-location" asChild>
                <Pressable style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>Add Location</Text>
                </Pressable>
              </Link>
              {/* <Link href="/add-song" asChild>
                <Pressable style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>Add Song</Text>
                </Pressable>
              </Link> */}
            </View>
          </>
        )}
      />
    </SafeAreaView>
  );
}
