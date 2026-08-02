import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { supabase } from "../lib/supabase";

export default function Profile() {
  const { phone } = useLocalSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    if (!phone) return;

    const { data, error } = await supabase
      .from("users")
      .select("name, email, phone")
      .eq("phone", phone)
      .maybeSingle();

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (data) {
      setName(data.name || "");
      setEmail(data.email || "");
      setMobile(data.phone || "");
    }
  };

  const handleSave = async () => {
    if (!name || !email) {
      Alert.alert("Error", "Name and Email cannot be empty");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("users")
      .update({ name, email })
      .eq("phone", phone);

    setLoading(false);

    if (error) {
      Alert.alert("Update Failed", error.message);
    } else {
      Alert.alert("Success", "Profile updated successfully");
      setIsEditing(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>My Profile</Text>

      {/* NAME */}
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={[
          styles.input,
          !isEditing && styles.disabledInput
        ]}
        value={name}
        onChangeText={setName}
        editable={isEditing}
      />

      {/* EMAIL */}
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[
          styles.input,
          !isEditing && styles.disabledInput
        ]}
        value={email}
        onChangeText={setEmail}
        editable={isEditing}
        keyboardType="email-address"
      />

      {/* MOBILE (Always disabled) */}
      <Text style={styles.label}>Mobile</Text>
      <TextInput
        style={[styles.input, styles.disabledInput]}
        value={mobile}
        editable={false}
      />

      {/* BUTTONS */}
      {!isEditing ? (
        <TouchableOpacity
          style={styles.button}
          onPress={() => setIsEditing(true)}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : "Save"}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 25,
    backgroundColor: "#F4F4F6",
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    marginBottom: 5,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#fff",
  },
  disabledInput: {
    backgroundColor: "#eee",
  },
  button: {
    marginTop: 30,
    backgroundColor: "#F7B500",
    padding: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});