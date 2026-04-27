import { selectableGenres } from "@/constants/selectableGeneres";
import { selectableLanguages } from "@/constants/selectableLanguages";
import { db } from "@/utils/firebase";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { SafeAreaView } from "react-native-safe-area-context";

import Toast from "react-native-toast-message";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#120a24",
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#503388",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    width: "100%",
    backgroundColor: "#24133f",
    color: "#f9f3ff",
  },
  container: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#3e266c",
    backgroundColor: "#1a0f33",
    padding: 16,
    gap: 10,
  },
  title: {
    color: "#ffe66d",
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    color: "#d8c7ff",
    fontSize: 14,
    marginBottom: 8,
  },
  fieldLabel: {
    color: "#ffe66d",
    fontSize: 13,
    fontWeight: "600",
  },
  dropDownWrapperTop: {
    zIndex: 2000,
  },
  dropDownWrapperBottom: {
    zIndex: 1000,
  },
  dropDown: {
    borderColor: "#503388",
    borderRadius: 12,
    minHeight: 44,
    backgroundColor: "#24133f",
  },
  dropDownContainer: {
    borderColor: "#503388",
    backgroundColor: "#1e1139",
  },
  dropdownText: {
    color: "#f9f3ff",
  },
  dropdownPlaceholder: {
    color: "#bca4e8",
  },
  ctaButton: {
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: "#ffe66d",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaButtonDisabled: {
    backgroundColor: "#998b49",
  },
  ctaButtonLabel: {
    color: "#2f1b53",
    fontWeight: "800",
    fontSize: 15,
  },
});

export default function AddSong() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genreOpen, setGenreOpen] = useState(false);
  const [genre, setGenre] = useState("");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [language, setLanguage] = useState("");
  const [songLength, setSongLength] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [addEnabled, setAddEnabled] = useState(false);

  const router = useRouter();

  const { locationId } = useLocalSearchParams<{
    locationId?: string;
  }>();

  useEffect(() => {
    if (title.length === 0 || artist.length === 0 || genre.length === 0) {
      setAddEnabled(false);
    } else {
      setAddEnabled(true);
    }
  }, [title, artist, genre]);

  const handleAddSong = () => {
    if (addEnabled) {
      db.collection("songs")
        .add({
          title: title,
          artist: artist,
          genre: genre,
          language: language,
          songLength: songLength,
          publishDate: publishDate,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .then((docRef) => {
          if (locationId) {
            db.collection("songLocations")
              .add({
                songId: docRef.id,
                locationId: locationId,
                source: "UserSubmitted",
                lastVerifiedAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
              })
              .then(() => router.back());
          } else {
            router.back();
          }
        });
    } else {
      Toast.show({
        type: "error",
        text1: "Addition Failed",
        text2: "Missing a required field.",
        position: "top", // or 'bottom'
        visibilityTime: 4000,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={["form"]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.container}
        renderItem={() => (
          <View style={styles.card}>
            <Text style={styles.title}>Add Song</Text>
            <Text style={styles.subtitle}>
              Expand the catalog with tracks singers are searching for.
            </Text>

            <Text style={styles.fieldLabel}>Song Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Dancing Queen"
              placeholderTextColor="#bca4e8"
              value={title}
              onChangeText={(newValue) => setTitle(newValue)}
            />
            <Text style={styles.fieldLabel}>Artist *</Text>
            <TextInput
              style={styles.input}
              placeholder="ABBA"
              placeholderTextColor="#bca4e8"
              value={artist}
              onChangeText={(newValue) => setArtist(newValue)}
            />
            <Text style={styles.fieldLabel}>Genre *</Text>
            <View style={styles.dropDownWrapperTop}>
              <DropDownPicker
                open={genreOpen}
                setOpen={setGenreOpen}
                value={genre}
                setValue={setGenre}
                items={selectableGenres}
                style={styles.dropDown}
                textStyle={styles.dropdownText}
                placeholderStyle={styles.dropdownPlaceholder}
                dropDownContainerStyle={styles.dropDownContainer}
                zIndex={2000}
                zIndexInverse={1000}
              />
            </View>
            <Text style={styles.fieldLabel}>Language</Text>
            <View style={styles.dropDownWrapperBottom}>
              <DropDownPicker
                open={languageOpen}
                setOpen={setLanguageOpen}
                value={language}
                setValue={setLanguage}
                items={selectableLanguages}
                style={styles.dropDown}
                textStyle={styles.dropdownText}
                placeholderStyle={styles.dropdownPlaceholder}
                dropDownContainerStyle={styles.dropDownContainer}
                zIndex={1000}
                zIndexInverse={2000}
              />
            </View>
            <Text style={styles.fieldLabel}>Song Length</Text>
            <TextInput
              style={styles.input}
              placeholder="3:52"
              placeholderTextColor="#bca4e8"
              value={songLength}
              onChangeText={(newValue) => setSongLength(newValue)}
            />
            <Text style={styles.fieldLabel}>Publish Date</Text>
            <TextInput
              style={styles.input}
              placeholder="1976"
              placeholderTextColor="#bca4e8"
              value={publishDate}
              onChangeText={(newValue) => setPublishDate(newValue)}
            />
            <Pressable
              style={[
                styles.ctaButton,
                !addEnabled && styles.ctaButtonDisabled,
              ]}
              disabled={!addEnabled}
              onPress={() => {
                handleAddSong();
              }}
            >
              <Text style={styles.ctaButtonLabel}>Save Song</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
