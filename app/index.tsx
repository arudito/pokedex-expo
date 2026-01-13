import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import CompareScreen from "./screens/ComparionScreen/ComparisonScreen";
import DetailScreen from "./screens/DetailScreen/DetailScreen";
import HomeScreen from "./screens/HomeScreen/HomeScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{
          headerShown: true,
          headerTitle: "",
          headerTransparent: true,
          headerTintColor: "#FFF",
        }}
      />
      <Stack.Screen
        name="Compare"
        component={CompareScreen}
        options={{
          headerShown: true,
          headerTitle: "Compare Pokemon",
          headerStyle: {
            backgroundColor: "#DC0A2D",
          },
          headerTintColor: "#FFF",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      />
    </Stack.Navigator>
    // </NavigationContainer>
  );
}
