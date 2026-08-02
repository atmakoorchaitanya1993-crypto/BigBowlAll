import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function Payment() {
  const router = useRouter();
  const params = useLocalSearchParams(); // ✅ GET ALL PARAMS

  const amount = params.amount;

  const handlePayment = () => {
    router.replace({
      pathname: "/success",
      params: {
        ...params,   // 🔥 KEEP EVERYTHING
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Advance Payment</Text>

      <Text style={styles.amount}>₹{amount}</Text>

      <TouchableOpacity
        style={styles.payBtn}
        onPress={handlePayment}
      >
        <Text style={styles.payText}>Pay Now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F2E6",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  amount: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 40,
  },
  payBtn: {
    backgroundColor: "#F4C542",
    padding: 16,
    borderRadius: 30,
    width: 250,
    alignItems: "center",
  },
  payText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});