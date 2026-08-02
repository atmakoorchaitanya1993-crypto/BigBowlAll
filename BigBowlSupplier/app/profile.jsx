import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "../lib/supabase";

import { useEffect, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
const { vendor_id } = useLocalSearchParams();

useEffect(() => {
  fetchProfile();
}, []);

const fetchProfile = async () => {
  if (!vendor_id) return;

  const { data, error } = await supabase
    .from("vendors")
    .select("*")
    .eq("id", Number(vendor_id))
    .single();

  if (error) {
    console.log(error);
    return;
  }

  // ✅ SET VALUES INTO INPUTS
  setName(data.owner_name || "");
  setPhone(data.phone || "");
};
const handleSave = async () => {
  if (!/^[6-9]\d{9}$/.test(phone)) {
    alert("Invalid phone number");
    return;
  }

  const { error } = await supabase
    .from("vendors")
    .update({
      owner_name: name,
      phone: phone,
    })
    .eq("id", vendor_id);

  if (error) {
    alert(error.message);
  } else {
    alert("Profile Updated ✅");
    router.back();
  }
};
  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PROFILE</Text>
      </View>

      {/* FORM */}
      <View style={styles.form}>

        {/* NAME */}
        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color="#1E63B5" />
          <TextInput
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
        </View>

        {/* PHONE */}
        <View style={styles.inputContainer}>
          <Ionicons name="call-outline" size={20} color="#1E63B5" />
          <TextInput
            placeholder="Phone Number"
            keyboardType="numeric"
            value={phone}
            onChangeText={setPhone}
            style={styles.input}
          />
        </View>

        {/* SAVE */}
        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },

  header: {
    height: 120,
    backgroundColor: "#1E63B5",
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  form: { padding: 20 },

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
    fontSize: 14,
  },

  button: {
    backgroundColor: "#1E63B5",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});