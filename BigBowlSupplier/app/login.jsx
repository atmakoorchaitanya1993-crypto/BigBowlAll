import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

import { useState } from "react";
import {
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

const { width, height } = Dimensions.get("window");

export default function Login() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 🔐 LOGIN FUNCTION

const handleLogin = async () => {
  if (!username || !password) {
    alert("Enter username and password");
    return;
  }

  const { data, error } = await supabase
    .from("vendors")
    .select("*")
    .eq("username", username)
    .eq("password_hash", password)
    .single();

  if (error || !data) {
    alert("Invalid credentials");
    return;
  }

  if (data.status !== "approved") {
    alert("Your account is not approved");
    return;
  }

  // 🔥 FIX: SAVE USER IN STORAGE
  await AsyncStorage.setItem(
    "user",
    JSON.stringify({
      id: data.id,
      username: data.username,
      business_name: data.business_name
    })
  );

  alert("Login Success ✅");

  router.replace({
    pathname: "/dashboard",
    params: {
      business_name: data.business_name,
      vendor_id: data.id,
    },
  });
};

  // 🔐 FORGOT PASSWORD VALIDATION
  const handleForgotPassword = async () => {
    if (!username) {
      alert("Enter username first");
      return;
    }

    const { data, error } = await supabase
      .from("vendors")
      .select("id")
      .eq("username", username)
      .single();

    if (error || !data) {
      alert("Username not found");
      return;
    }

    // ✅ Navigate to reset page
    router.push({
      pathname: "/forgot-password",
      params: { username },
    });
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <LinearGradient
        colors={["#1E63B5", "#4A90E2"]}
        style={styles.topBackground}
      >
        <Text style={styles.headerTitle}>LOGIN</Text>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>

        {/* LOGO CARD */}
        <View style={styles.glassCard}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
          />
          <Text style={styles.subtitle}>SUPPLIER APP</Text>
        </View>

        <Text style={styles.welcome}>Welcome Back!</Text>
        <Text style={styles.loginText}>Supplier Login</Text>

        {/* FORM */}
        <View style={styles.form}>

          {/* USERNAME */}
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#1E63B5" />
            <TextInput
              placeholder="Username"
              placeholderTextColor="#4c5156"
              style={styles.input}
              value={username}
              onChangeText={setUsername}
            />
          </View>

          {/* PASSWORD */}
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#1E63B5" />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#7A8CA5"
              secureTextEntry={!showPassword}
              style={styles.input}
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#555"
              />
            </TouchableOpacity>
          </View>

          {/* FORGOT PASSWORD */}
          <TouchableOpacity onPress={handleForgotPassword}>
            <Text style={styles.forgot}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* LOGIN BUTTON */}
          <TouchableOpacity activeOpacity={0.8} onPress={handleLogin}>
            <LinearGradient
              colors={["#1E63B5", "#0B3D91"]}
              style={styles.loginButton}
            >
              <Text style={styles.loginTextBtn}>Login</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* REGISTER */}
          <TouchableOpacity onPress={() => router.replace("/register")}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
              <Text style={styles.registerLink}>Register Here</Text>
            </Text>
          </TouchableOpacity>

        </View>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF2FB",
  },

  topBackground: {
    height: height * 0.2,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    letterSpacing: 2,
  },

  content: {
    flex: 1,
    alignItems: "center",
    marginTop: -40,
  },

  glassCard: {
    width: width * 0.8,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },

  logo: {
    width: 100,
    height: 100,
    borderRadius: 15,
    marginBottom: 10,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2a07f2",
  },

  subtitle: {
    fontSize: 13,
    color: "#EAF2FB",
  },

  welcome: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2E4A7D",
  },

  loginText: {
    fontSize: 14,
    color: "#1c2028",
    marginBottom: 20,
  },

  form: {
    width: width * 0.9,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 55,
  },

  input: {
    marginLeft: 10,
    flex: 1,
  },

  forgot: {
    textAlign: "right",
    color: "#4A6FA5",
    marginBottom: 20,
  },

  loginButton: {
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  loginTextBtn: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  registerText: {
    textAlign: "center",
    color: "#5A6F95",
    marginTop: 15,
  },

  registerLink: {
    color: "#1E63B5",
    fontWeight: "bold",
  },
});