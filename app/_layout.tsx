import "@/utils/firebase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <Stack>
          <Stack.Screen
            name="index"
            options={{ headerShown: true, headerTitle: "Karaoke Finder" }}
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
              headerTitle: "Add Location",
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
