import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, Easing } from "react-native";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function Splash() {
  const router = useRouter();
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function start() {
      console.log("Splash screen starting...");
      await SplashScreen.hideAsync();
      console.log("Splash screen hidden");

      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -40,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          friction: 3,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start(() => {
        console.log("Animation completed, navigating to login...");
        setTimeout(() => {
          console.log("Navigating to /login");
          router.replace("/login");
        }, 800);
      });
    }

    start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/splash.png")}
        style={[
          styles.logo,
          { transform: [{ translateY: bounceAnim }] },
        ]}
        resizeMode="contain"
      />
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
  logo: {
    width: 250,
    height: 250,
  },
});
