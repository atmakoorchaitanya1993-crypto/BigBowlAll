import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function ResetPassword() {
  const { username } = useLocalSearchParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔐 RESET FUNCTION
  const handleReset = async () => {
    if (!password || !confirmPassword) {
      alert("Enter all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("vendors")
      .update({ password_hash: password })
      .eq("username", username);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Password updated successfully ✅");

    setTimeout(() => {
      router.replace("/login");
    }, 800);
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* 🔙 BACK BUTTON */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace("/login")}
      >
        <Ionicons name="arrow-back" size={20} color="#1E63B5" />
      </TouchableOpacity>

      {/* HEADER */}
      <LinearGradient
        colors={["#1E63B5", "#4A90E2"]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>RESET PASSWORD</Text>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>

        <Text style={styles.title}>Create New Password</Text>
        <Text style={styles.subtitle}>
          Enter and confirm your new password
        </Text>

        {/* NEW PASSWORD */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#1E63B5" />
          <TextInput
            placeholder="New Password"
            placeholderTextColor="#4c5156"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {/* CONFIRM PASSWORD */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#1E63B5" />
          <TextInput
            placeholder="Retype Password"
            placeholderTextColor="#7A8CA5"
            secureTextEntry
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* SAVE BUTTON */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={{ width: "100%" }}
          onPress={handleReset}
          disabled={loading}
        >
          <LinearGradient
            colors={["#1E63B5", "#0B3D91"]}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              {loading ? "Updating..." : "Save"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF2FB",
  },

  backButton: {
    position: "absolute",
    top: 45,
    left: 15,
    zIndex: 10,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 20,
    elevation: 3,
  },

  header: {
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: 2,
    paddingTop: 70,
  },

  content: {
    flex: 1,
    alignItems: "center",
    padding: 20,
    marginTop: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2E4A7D",
    marginBottom: 10,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#6C7FA3",
    marginBottom: 30,
    textAlign: "center",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 55,
    width: "100%",
    marginBottom: 20,
    elevation: 3,
  },

  input: {
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
  },

  button: {
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});