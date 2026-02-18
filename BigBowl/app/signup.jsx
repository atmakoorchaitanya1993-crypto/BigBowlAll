import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function Signup() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>

        {/* TOP GRADIENT */}
        <LinearGradient
          colors={["#FFC107", "#FFD54F"]}
          style={styles.topSection}
        >
          <Text style={styles.logo}>
            <Text style={{ color: "white" }}>big</Text>
            <Text style={{ color: "#1A237E" }}>bowl</Text>
          </Text>
        </LinearGradient>

        {/* CONTENT CARD */}
        <View style={styles.card}>
          <Text style={styles.title}>Sign Up</Text>
          <Text style={styles.subtitle}>
            Create your account to get started!
          </Text>

          {/* PHONE INPUT */}
          <View style={styles.inputBox}>
            <Image
              source={require("../assets/india.png")}
              style={styles.flag}
            />
            <Text style={styles.code}>+91</Text>

            <TextInput
              placeholder="Mobile number"
              keyboardType="numeric"
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          {/* EMAIL INPUT */}
          <View style={styles.inputBox}>
            <Image
              source={require("../assets/mail.png")}
              style={styles.mailIcon}
            />
            <TextInput
              placeholder="Email address"
              keyboardType="email-address"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* SEND OTP BUTTON */}
          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              router.push({
                pathname: "/otp",
                params: { phone },
              })
            }
          >
            <Text style={styles.btnText}>Send OTP</Text>
          </TouchableOpacity>

          {/* LOGIN LINK */}
          <TouchableOpacity onPress={() => router.push("/login")}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
              <Text style={{ color: "#FFC107", fontWeight: "bold" }}>
                Login
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* BOTTOM IMAGE */}
        <Image
          source={require("../assets/bowl.png")}
          style={styles.bowl}
          resizeMode="contain"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8E1",
  },

  topSection: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },

  logo: {
    fontSize: 38,
    fontWeight: "bold",
  },

  card: {
    padding: 25,
    marginTop: -40,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1A237E",
    marginBottom: 10,
  },

  subtitle: {
    textAlign: "center",
    marginBottom: 25,
    color: "#555",
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFC107",
    borderRadius: 15,
    paddingHorizontal: 12,
    marginBottom: 18,
    height: 55,
  },

  flag: {
    width: 30,
    height: 20,
    marginRight: 8,
  },

  mailIcon: {
    width: 22,
    height: 22,
    marginRight: 10,
  },

  code: {
    marginRight: 10,
    fontSize: 16,
  },

  input: {
    flex: 1,
  },

  button: {
    backgroundColor: "#FFC107",
    padding: 15,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 10,
  },

  btnText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "white",
  },

  loginText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 15,
    color: "#333",
  },

  bowl: {
    width: width,
    height: 220,
    marginTop: 10,
  },
});
