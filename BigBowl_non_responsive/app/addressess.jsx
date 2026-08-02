import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { useLocalSearchParams } from "expo-router";
import { supabase } from "../lib/supabase";

export default function Addresses() {
  const { phone } = useLocalSearchParams();

  const [addresses, setAddresses] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    
    full_address: "",
    mobile: "",
    pincode: "",
    city: "Hyderabad",
    state: "Telangana",
    latitude: null,
    longitude: null,
  });

  const [region, setRegion] = useState(null);

  useEffect(() => {
    if (phone) fetchAddresses();
  }, [phone]);

  const fetchAddresses = async () => {
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_phone", phone);

    if (data) setAddresses(data);
  };

  const handleMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setForm({ ...form, latitude, longitude });
  };

  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    setRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleSave = async () => {
    if (!form.full_address || !form.mobile) {
      Alert.alert("Fill all required fields");
      return;
    }

    if (editingId) {
      await supabase
        .from("addresses")
        .update(form)
        .eq("id", editingId);
    } else {
      await supabase
        .from("addresses")
        .insert([{ ...form, user_phone: phone }]);
    }

    setEditingId(null);
    setForm({
      full_address: "",
      mobile: "",
      pincode: "",
      city: "Hyderabad",
      state: "Telangana",
      latitude: null,
      longitude: null,
    });

    fetchAddresses();
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm(item);
    setRegion({
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleDelete = async (id) => {
    await supabase.from("addresses").delete().eq("id", id);
    fetchAddresses();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>My Addressess</Text>

      {addresses.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={{ fontWeight: "bold" }}>{item.full_address}</Text>
          <Text>{item.city}, {item.state}</Text>
          <Text>Pincode: {item.pincode}</Text>
          <Text>Mobile: {item.mobile}</Text>

          <View style={{ flexDirection: "row", marginTop: 10 }}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => handleEdit(item)}
            >
              <Text style={{ color: "white" }}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={{ color: "white" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={styles.form}>
        
  <Text style={styles.formHeading}>
    {editingId ? "Edit Address" : "Add Address"}
  </Text>
        
        <TextInput
          placeholder="Full Address"
          style={styles.input}
          value={form.full_address}
          onChangeText={(t) => setForm({ ...form, full_address: t })}
        />

        <TextInput
          placeholder="Mobile"
          style={styles.input}
          keyboardType="numeric"
          value={form.mobile}
          onChangeText={(t) => setForm({ ...form, mobile: t })}
        />

        <TextInput
          placeholder="Pincode"
          style={styles.input}
          keyboardType="numeric"
          value={form.pincode}
          onChangeText={(t) => setForm({ ...form, pincode: t })}
        />

        <Picker
          selectedValue={form.city}
          onValueChange={(val) => setForm({ ...form, city: val })}
        >
          <Picker.Item label="Hyderabad" value="Hyderabad" />
          <Picker.Item label="Bangalore" value="Bangalore" />
          <Picker.Item label="Chennai" value="Chennai" />
        </Picker>

        <Picker
          selectedValue={form.state}
          onValueChange={(val) => setForm({ ...form, state: val })}
        >
          <Picker.Item label="Telangana" value="Telangana" />
          <Picker.Item label="Karnataka" value="Karnataka" />
          <Picker.Item label="Tamil Nadu" value="Tamil Nadu" />
        </Picker>

        <TouchableOpacity style={styles.locBtn} onPress={getCurrentLocation}>
          <Text style={{ color: "white" }}>Use Current Location</Text>
        </TouchableOpacity>

        {region && (
          <MapView
            style={{ height: 200, marginVertical: 10 }}
            region={region}
            onPress={handleMapPress}
          >
            {form.latitude && (
              <Marker
                coordinate={{
                  latitude: Number(form.latitude),
                  longitude: Number(form.longitude),
                }}
              />
            )}
          </MapView>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={{ color: "white" }}>
            {editingId ? "Update Address" : "Save Address"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 90, backgroundColor: "#F4F4F6" },
  title: { fontSize: 22, textAlign:"center",fontWeight: "bold", marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  form: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#F7B500",
    padding: 15,
    alignItems: "center",
    borderRadius: 25,
  },
  editBtn: {
    backgroundColor: "blue",
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8,
  },
  locBtn: {
    backgroundColor: "green",
    padding: 10,
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 10,
  },
  formHeading: {
  fontSize: 18,
  fontWeight: "bold",
  textAlign:"center",
  marginBottom: 15,
  color: "#1A237E",
},
});