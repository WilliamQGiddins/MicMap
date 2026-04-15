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

export default function AddLocation() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [website, setWebsite] = useState("");
  const [karaokeSystem, setKaraokeSystem] = useState("");
  const [addEnabled, setAddEnabled] = useState(false);

  const router = useRouter();

  const { songId } = useLocalSearchParams<{
    songId?: string;
  }>();

  useEffect(() => {
    if (
      name.length === 0 ||
      address.length === 0 ||
      city.length === 0 ||
      state.length === 0 ||
      zip.length === 0
    ) {
      setAddEnabled(false);
    } else {
      setAddEnabled(true);
    }
  }, [name, address, city, state, zip]);

  const handleAddLocation = () => {
    if (addEnabled) {
      db.collection("karaokeLocations")
        .add({
          name: name,
          address: address,
          city: city,
          state: state,
          zip: zip,
          phoneNumber: phoneNumber,
          geoLocation: [0, 0],
          website: website,
          karaokeSystem: karaokeSystem,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .then((docRef) => {
          if (songId) {
            db.collection("songLocations")
              .add({
                songId: songId,
                locationId: docRef.id,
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
      <Text>Location Name *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Name"}
        value={name}
        onChangeText={(newValue) => setName(newValue)}
      />
      <Text>Address *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Address"}
        value={address}
        onChangeText={(newValue) => setAddress(newValue)}
      />
      <Text>City *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"City"}
        value={city}
        onChangeText={(newValue) => setCity(newValue)}
      />
      <Text>State *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"State"}
        value={state}
        onChangeText={(newValue) => setState(newValue)}
      />
      <Text>Zip *</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Zip"}
        value={zip}
        onChangeText={(newValue) => setZip(newValue)}
      />
      <Text>Phone Number</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Phone Number"}
        value={phoneNumber}
        onChangeText={(newValue) => setPhoneNumber(newValue)}
      />
      <Text>Website</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Website"}
        value={website}
        onChangeText={(newValue) => setWebsite(newValue)}
      />
      <Text>Karaoke System</Text>
      <TextInput
        style={styles.input}
        //placeholder={"Karaoke System"}
        value={karaokeSystem}
        onChangeText={(newValue) => setKaraokeSystem(newValue)}
      />
      <Button
        title="Add Location"
        onPress={() => {
          handleAddLocation();
        }}
      />
    </View>
  );
}
