import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "../lib/supabase";

import { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function VendorDetails() {

  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
const { vendor_id } = useLocalSearchParams();

useEffect(() => {
  fetchVendor();
}, []);

const fetchVendor = async () => {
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

  // ✅ SET ALL FIELDS
  setPhone(data.phone || "");
  setAltPhone(data.alt_phone || "");
  setEmail(data.email || "");
  setWhatsapp(data.whatsapp || "");
  setWebsite(data.website || "");
  setAddress(data.address || "");
  setDescription(data.description || "");
};
const handleSave = async () => {
  if (!/\S+@\S+\.\S+/.test(email)) {
    alert("Invalid Email");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    alert("Invalid Phone Number");
    return;
  }

  const { error } = await supabase
    .from("vendors")
    .update({
      phone,
      alt_phone: altPhone,
      email,
      whatsapp,
      website,
      address,
      description,
    })
    .eq("id", vendor_id);

  if (error) {
    alert(error.message);
  } else {
    alert("Vendor Details Updated ✅");
    router.back();
  }
};
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>VENDOR DETAILS</Text>
        </View>

        <View style={styles.form}>

          {/* CONTACT DETAILS */}
          <Text style={styles.sectionTitle}>Contact Details</Text>

          <Input icon="call-outline" placeholder="Phone Number" value={phone} setValue={setPhone} />
          <Input icon="call-outline" placeholder="Alternate Phone" value={altPhone} setValue={setAltPhone} />
          <Input icon="mail-outline" placeholder="Email" value={email} setValue={setEmail} />
          <Input icon="logo-whatsapp" placeholder="WhatsApp" value={whatsapp} setValue={setWhatsapp} />

          {/* BUSINESS INFO */}
          <Text style={styles.sectionTitle}>Business Information</Text>

          <Input icon="globe-outline" placeholder="Website" value={website} setValue={setWebsite} />
          <Input icon="location-outline" placeholder="Address" value={address} setValue={setAddress} />
          <Input icon="document-outline" placeholder="Description" value={description} setValue={setDescription} multiline />

          {/* SAVE */}
          <TouchableOpacity style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>Save Changes</Text>
          </TouchableOpacity>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function Input({ icon, placeholder, value, setValue, multiline }) {
  return (
    <View style={styles.inputContainer}>
      <Ionicons name={icon} size={20} color="#1E63B5" />
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={setValue}
        multiline={multiline}
        style={[styles.input, multiline && { height: 80 }]}
      />
    </View>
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

  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#2E4A7D",
    marginBottom: 10,
    marginTop: 10,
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
    fontSize: 14,
  },

  button: {
    backgroundColor: "#1E63B5",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});