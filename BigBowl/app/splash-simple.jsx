import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function SplashSimple() {
  const router = useRouter();

  useEffect(() => {
    console.log("Simple splash starting...");
    setTimeout(() => {
      console.log("Navigating to login...");
      router.replace("/login");
    }, 2000);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>BigBowl</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FF7A00",
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 48,
    color: "white",
    fontWeight: "bold",
  },
});
