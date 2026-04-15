import { db } from "@/utils/firebase";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

import Toast from "react-native-toast-message";

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  view: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default function AddSong() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("");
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
    <View style={styles.container}>
      <Text>Song Title *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Title"}
        value={title}
        onChangeText={(newValue) => setTitle(newValue)}
      />
      <Text>Artist *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Artist"}
        value={artist}
        onChangeText={(newValue) => setArtist(newValue)}
      />
      <Text>Genre *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Genre"}
        //TO DO: SHOULD BE A DROPDOWN
        value={genre}
        onChangeText={(newValue) => setGenre(newValue)}
      />
      <Text>Language</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Language"}
        value={language}
        onChangeText={(newValue) => setLanguage(newValue)}
      />
      <Text>Song Length</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Song Length"}
        value={songLength}
        onChangeText={(newValue) => setSongLength(newValue)}
      />
      <Text>Publish Date</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Publish Date"}
        value={publishDate}
        onChangeText={(newValue) => setPublishDate(newValue)}
      />
      <Button
        title="Add Song"
        onPress={() => {
          handleAddSong();
        }}
      />
    </View>
  );
}
