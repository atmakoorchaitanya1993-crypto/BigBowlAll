import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function Register() {

  const [form, setForm] = useState({});

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  // ✅ VALIDATIONS
  const validateEmail = (email) =>
    /\S+@\S+\.\S+/.test(email);

  const validatePhone = (phone) =>
    /^[6-9]\d{9}$/.test(phone);

  // ✅ REGISTER FUNCTION
const handleRegister = async () => {
  try {
    // ✅ REQUIRED FIELD CHECKS
    if (!form.username || form.username.trim().length < 4) {
      alert("Username must be at least 4 characters");
      return;
    }

    if (!form.password || form.password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    // ✅ EMAIL VALIDATION
    if (!validateEmail(form.email)) {
      alert("Invalid Email");
      return;
    }

    // ✅ PHONE VALIDATION
    if (!validatePhone(form.phone)) {
      alert("Invalid Phone Number");
      return;
    }

    // ✅ OPTIONAL: CHECK USERNAME ALREADY EXISTS
    const { data: existingUser } = await supabase
      .from("vendors")
      .select("id")
      .eq("username", form.username)
      .single();

    if (existingUser) {
      alert("Username already exists");
      return;
    }

    // ✅ INSERT
    const { error } = await supabase
      .from("vendors")
      .insert([
        {
          registration_number: form.registration_number,
          business_name: form.business_name,
          gst_number: form.gst_number,
          owner_name: form.owner_name,
          supervisor_name: form.supervisor_name,
          phone: form.phone,
          alt_phone: form.alt_phone,
          email: form.email,
          whatsapp: form.whatsapp,
          website: form.website,
          address: form.address,
          description: form.description,
          username: form.username,
          password_hash: form.password,
          status: "approved",
        },
      ]);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Registered Successfully ✅");

    setTimeout(() => {
      router.replace("/login");
    }, 800);

  } catch (err) {
    console.log(err);
    alert("Something went wrong");
  }
};

  return (
    <SafeAreaView style={styles.container}>

      {/* 🔥 KEYBOARD FIX */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >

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
              <Text style={styles.headerTitle}>REGISTER</Text>
            </LinearGradient>

            {/* FORM */}
            <View style={styles.form}>

              <Section title="Vendor Registration">
                <Input icon="document-text-outline" placeholder="Registration Number" onChange={(v)=>handleChange("registration_number",v)} />
                <Input icon="business-outline" placeholder="Business Name" onChange={(v)=>handleChange("business_name",v)} />
                <Input icon="receipt-outline" placeholder="GST Number" onChange={(v)=>handleChange("gst_number",v)} />
              </Section>

              <Section title="Owner Details">
                <Input icon="person-outline" placeholder="Owner Name" onChange={(v)=>handleChange("owner_name",v)} />
                <Input icon="people-outline" placeholder="Supervisor Name" onChange={(v)=>handleChange("supervisor_name",v)} />
              </Section>

              <Section title="Contact Details">
                <Input icon="call-outline" placeholder="Phone Number" onChange={(v)=>handleChange("phone",v)} />
                <Input icon="call-outline" placeholder="Alternate Phone Number" onChange={(v)=>handleChange("alt_phone",v)} />
                <Input icon="mail-outline" placeholder="Email Address" onChange={(v)=>handleChange("email",v)} />
                <Input icon="logo-whatsapp" placeholder="WhatsApp Number" onChange={(v)=>handleChange("whatsapp",v)} />
              </Section>

              <Section title="Business Information">
                <Input icon="globe-outline" placeholder="Website" onChange={(v)=>handleChange("website",v)} />
                <Input icon="location-outline" placeholder="Address" onChange={(v)=>handleChange("address",v)} />
                <Input icon="document-outline" placeholder="Business Description" multiline onChange={(v)=>handleChange("description",v)} />
              </Section>

              <Section title="Login Details">
                <Input icon="person-circle-outline" placeholder="Username" onChange={(v)=>handleChange("username",v)} />
                <Input icon="lock-closed-outline" placeholder="Password" secure onChange={(v)=>handleChange("password",v)} />
              </Section>

              {/* BUTTON */}
              <TouchableOpacity activeOpacity={0.8} onPress={handleRegister}>
                <LinearGradient
                  colors={["#1E63B5", "#0B3D91"]}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Register</Text>
                </LinearGradient>
              </TouchableOpacity>

            </View>

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

/* KEEP YOUR EXISTING COMPONENTS SAME */
function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Input({ icon, placeholder, secure, multiline, onChange }) {
  return (
    <View style={styles.inputContainer}>
      <Ionicons name={icon} size={20} color="#1E63B5" />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#4c5156"
        secureTextEntry={secure}
        multiline={multiline}
        onChangeText={onChange}
        style={[styles.input, multiline && { height: 80 }]}
      />
    </View>
  );
}
/* STYLES */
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
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    paddingTop: 60,
  },

  form: {
    padding: 15,
  },

  section: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E63B5",
    marginBottom: 10,
    textAlign: "center",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 50,
    borderWidth: 1,
    borderColor: "#E0E6F0",
  },

  input: {
    marginLeft: 10,
    flex: 1,
    fontSize: 15,
    color: "#000",
    fontWeight: "500",
  },

  button: {
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});