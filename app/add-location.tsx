import { selectableStates } from "@/constants/selectableStates";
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
  dropDownWrapper: {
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
  const [stateOpen, setStateOpen] = useState(false);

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
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={["form"]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.container}
        renderItem={() => (
          <View style={styles.card}>
            <Text style={styles.title}>Add Venue</Text>
            <Text style={styles.subtitle}>
              Add a karaoke spot where singers can discover your tracks.
            </Text>

            <Text style={styles.fieldLabel}>Location Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Moonlight Karaoke Lounge"
              placeholderTextColor="#bca4e8"
              value={name}
              onChangeText={(newValue) => setName(newValue)}
            />
            <Text style={styles.fieldLabel}>Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="123 Harmony Street"
              placeholderTextColor="#bca4e8"
              value={address}
              onChangeText={(newValue) => setAddress(newValue)}
            />
            <Text style={styles.fieldLabel}>City *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nashville"
              placeholderTextColor="#bca4e8"
              value={city}
              onChangeText={(newValue) => setCity(newValue)}
            />
            <Text style={styles.fieldLabel}>State *</Text>
            <View style={styles.dropDownWrapper}>
              <DropDownPicker
                open={stateOpen}
                setOpen={setStateOpen}
                value={state}
                setValue={setState}
                items={selectableStates}
                style={styles.dropDown}
                textStyle={styles.dropdownText}
                placeholderStyle={styles.dropdownPlaceholder}
                dropDownContainerStyle={styles.dropDownContainer}
                zIndex={1000}
                zIndexInverse={2000}
              />
            </View>
            <Text style={styles.fieldLabel}>Zip *</Text>
            <TextInput
              style={styles.input}
              placeholder="37203"
              placeholderTextColor="#bca4e8"
              value={zip}
              onChangeText={(newValue) => setZip(newValue)}
            />
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="(555) 123-4567"
              placeholderTextColor="#bca4e8"
              value={phoneNumber}
              onChangeText={(newValue) => setPhoneNumber(newValue)}
            />
            <Text style={styles.fieldLabel}>Website</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com"
              placeholderTextColor="#bca4e8"
              value={website}
              onChangeText={(newValue) => setWebsite(newValue)}
            />
            <Text style={styles.fieldLabel}>Karaoke System</Text>
            <TextInput
              style={styles.input}
              placeholder="KJ Pro 5000"
              placeholderTextColor="#bca4e8"
              value={karaokeSystem}
              onChangeText={(newValue) => setKaraokeSystem(newValue)}
            />
            <Pressable
              style={[
                styles.ctaButton,
                !addEnabled && styles.ctaButtonDisabled,
              ]}
              disabled={!addEnabled}
              onPress={() => {
                handleAddLocation();
              }}
            >
              <Text style={styles.ctaButtonLabel}>Save Venue</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
