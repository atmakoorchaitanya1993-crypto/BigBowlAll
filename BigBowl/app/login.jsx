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
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { USE_DUMMY_OTP } from "../config";
import { supabase } from "../lib/supabase";


const { width } = Dimensions.get("window");

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  
  const handleSendOtp = async () => {
  if (phone.length !== 10) {
    Alert.alert("Invalid Number", "Please enter a valid 10 digit mobile number.");
    return;
  }

  setLoading(true);

  const { data } = await supabase
    .from("users")
    .select("phone")
    .eq("phone", phone)
    .maybeSingle();

  setLoading(false);

  if (!data) {
    Alert.alert(
      "Account Not Found",
      "Your account is not created. Please create an account first.",
      [
        {
          text: "Create Account",
          onPress: () => router.push("/signup"),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
    return;
  }

  // ✅ If exists → continue
  router.push({
    pathname: "/otp",
    params: { phone, dummyOtp: "1234" },
  });
};
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>
        <LinearGradient
          colors={["#FFC107", "#FFD54F"]}
          style={styles.topSection}
        >
          <Text style={styles.logo}>
            <Text style={{ color: "white" }}>big</Text>
            <Text style={{ color: "#1A237E" }}>bowl</Text>
          </Text>
        </LinearGradient>

        <View style={styles.card}>
          <Text style={styles.title}>Login</Text>
          <Text style={styles.subtitle}>
            Enter your mobile number to login.
          </Text>

          <View style={styles.inputBox}>
            <Image
              source={require("../assets/india.png")}
              style={styles.flag}
            />
            <Text style={styles.code}>+91</Text>

            <TextInput
              placeholder="Mobile number"
              keyboardType="numeric"
              maxLength={10}
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSendOtp}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? "Sending..." : "Send OTP"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/signup")}>
            <Text style={styles.signup}>Create Account</Text>
          </TouchableOpacity>
        </View>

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
  container: { flex: 1, backgroundColor: "#FFF8E1" },
  topSection: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  logo: { fontSize: 40, fontWeight: "bold" },
  card: { padding: 25, marginTop: -40 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    color: "#1A237E",
  },
  subtitle: { textAlign: "center", marginBottom: 25, color: "#555" },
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
  flag: { width: 30, height: 20, marginRight: 8 },
  code: { marginRight: 10, fontSize: 16 },
  input: { flex: 1 },
  button: {
    backgroundColor: "#FFC107",
    padding: 15,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: { fontWeight: "bold", fontSize: 16, color: "white" },
  signup: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#FFC107",
    fontWeight: "bold",
  },
  bowl: { width: width, height: 220, marginTop: 20 },
});

