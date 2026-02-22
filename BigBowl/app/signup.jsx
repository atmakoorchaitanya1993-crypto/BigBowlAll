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
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function Signup() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (phone.length !== 10) {
      Alert.alert("Enter valid mobile number");
      return;
    }

    if (!email.includes("@")) {
      Alert.alert("Enter valid email");
      return;
    }

    setLoading(true);

    // Check duplicate
    const { data: existingUser } = await supabase
      .from("users")
      .select("*")
      .eq("phone", phone)
      .single();

    if (existingUser) {
      setLoading(false);
      Alert.alert("Phone already registered");
      return;
    }

    // Insert user
    const { error } = await supabase
      .from("users")
      .insert([{ phone, email }]);

    setLoading(false);

    if (error) {
      console.log("Insert Error:", error);
      Alert.alert(error.message);
      return;
    }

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
          <Text style={styles.title}>Sign Up</Text>

          <View style={styles.inputBox}>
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

          <View style={styles.inputBox}>
            <TextInput
              placeholder="Email address"
              keyboardType="email-address"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSendOtp}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? "Processing..." : "Send OTP"}
            </Text>
          </TouchableOpacity>
        </View>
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
  },
  logo: { fontSize: 38, fontWeight: "bold" },
  card: { padding: 25 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20 },
  inputBox: {
    borderWidth: 1,
    borderColor: "#FFC107",
    borderRadius: 10,
    marginBottom: 15,
    padding: 10,
  },
  input: { flex: 1 },
  code: { marginBottom: 5 },
  button: {
    backgroundColor: "#FFC107",
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "bold" },
});
