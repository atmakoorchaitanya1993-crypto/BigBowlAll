import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState("");

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>
        
        {/* TOP YELLOW GRADIENT */}
        <LinearGradient
          colors={["#FFC107", "#FFD54F"]}
          style={styles.topSection}
        >
          <Text style={styles.logo}>
            <Text style={{ color: "white" }}>big</Text>
            <Text style={{ color: "#1A237E" }}>bowl</Text>
          </Text>
        </LinearGradient>

        {/* WHITE CARD SECTION */}
        <View style={styles.card}>
          <Text style={styles.title}>Login</Text>
          <Text style={styles.subtitle}>
            Enter your mobile number to login.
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

          {/* SEND OTP BUTTON */}
          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              router.push({ pathname: "/otp", params: { phone } })
            }
          >
            <Text style={styles.btnText}>Send OTP</Text>
          </TouchableOpacity>

          {/* SIGNUP LINK */}
          <TouchableOpacity onPress={() => router.push("/signup")}>
            <Text style={styles.signup}>
              Create Account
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
    fontSize: 40,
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
    marginBottom: 10,
    color: "#1A237E",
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
    paddingHorizontal: 10,
    marginBottom: 20,
    height: 55,
  },

  flag: {
    width: 30,
    height: 20,
    marginRight: 8,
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

  signup: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#FFC107",
    fontWeight: "bold",
  },

  bowl: {
    width: width,
    height: 220,
    marginTop: 20,
  },
});
