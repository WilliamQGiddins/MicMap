import "@/utils/firebase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect } from "react";
import mobileAds from "react-native-google-mobile-ads";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const queryClient = new QueryClient();

export default function RootLayout() {
  useEffect(() => {
    mobileAds().initialize();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#2f1b53",
            },
            headerTintColor: "#ffe66d",
            headerTitleStyle: {
              fontWeight: "700",
            },
            contentStyle: {
              backgroundColor: "#120a24",
            },
          }}
        >
          <Stack.Screen
            name="index"
            options={{ headerShown: false, headerTitle: "Mic Map" }}
          />
          <Stack.Screen
            name="add-song"
            options={{
              headerShown: true,
              headerTitle: "Add Song",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="add-location"
            options={{
              headerShown: true,
              headerTitle: "Add Venue",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="display-song-locations"
            options={{
              headerShown: true,
              headerTitle: "Song Locations",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="display-locations-songs"
            options={{
              headerShown: true,
              headerTitle: "Location Songs",
              presentation: "modal",
            }}
          />
        </Stack>
        <Toast />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
