import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";

const { width } = Dimensions.get("window");

export default function OTP() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(30);

  const inputs = useRef([]);

  // Countdown Timer
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(timer - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 3) {
      inputs.current[index + 1].focus();
    }
  };

  const verifyOTP = () => {
    const fullOtp = otp.join("");
    if (fullOtp.length === 4) {
      router.replace("/home");
    } else {
      alert("Enter valid OTP");
    }
  };

  return (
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

      {/* CONTENT */}
      <View style={styles.card}>
        <Text style={styles.title}>OTP Verification</Text>
        <Text style={styles.subtitle}>
          Enter the 4-digit code sent to
        </Text>
        <Text style={styles.phone}>+91-{phone}</Text>

        {/* OTP BOXES */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref)}
              style={styles.otpBox}
              keyboardType="numeric"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
            />
          ))}
        </View>

        {/* VERIFY BUTTON */}
        <TouchableOpacity style={styles.button} onPress={verifyOTP}>
          <Text style={styles.btnText}>Verify</Text>
        </TouchableOpacity>

        {/* RESEND */}
        <Text style={styles.resend}>
          Didn’t receive the code?{" "}
          <Text style={{ fontWeight: "bold" }}>
            {timer > 0 ? `Resend OTP (00:${timer})` : "Resend OTP"}
          </Text>
        </Text>
      </View>

      {/* BOTTOM IMAGE */}
      <Image
        source={require("../assets/restaurant.jpg")}
        style={styles.bottomImage}
        resizeMode="cover"
        blurRadius={2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8E1",
  },

  topSection: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },

  logo: {
    fontSize: 36,
    fontWeight: "bold",
  },

  card: {
    padding: 25,
    marginTop: -30,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1A237E",
    marginBottom: 10,
  },

  subtitle: {
    textAlign: "center",
    color: "#555",
  },

  phone: {
    textAlign: "center",
    fontWeight: "bold",
    marginVertical: 10,
  },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 25,
  },

  otpBox: {
    width: 60,
    height: 60,
    borderWidth: 1,
    borderColor: "#FFC107",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 20,
  },

  button: {
    backgroundColor: "#FFC107",
    padding: 15,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 15,
  },

  btnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },

  resend: {
    textAlign: "center",
    color: "#333",
  },

  bottomImage: {
    width: width,
    height: 180,
    position: "absolute",
    bottom: 0,
  },
});
