import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "../lib/supabase";

import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function AddItem() {
  const { vendor_id, item_id } = useLocalSearchParams();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [available, setAvailable] = useState(true);
  const [foodType, setFoodType] = useState("veg");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState(null);

  // 🔥 FETCH ITEM (EDIT MODE)
  useEffect(() => {
    if (item_id) fetchItem();
  }, [item_id]);

  const fetchItem = async () => {
    const { data } = await supabase
      .from("items")
      .select("*")
      .eq("id", item_id)
      .single();

    if (data) {
      setName(data.name);
      setPrice(String(data.price));
      setCategory(data.category);
      setFoodType(data.food_type);
      setDescription(data.description);
      setAvailable(data.is_available);
      setImage(data.image_url);
    }
  };

  // 📸 PICK IMAGE (ONLY ADD MODE)
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Permission required");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // ☁️ UPLOAD IMAGE
//   const uploadImage = async () => {
//   try {
//     if (!image) return null;

//     const fileName = `item-${Date.now()}.jpg`;

//     // 🔥 convert to arrayBuffer (important for React Native)
//     const response = await fetch(image);
//     const arrayBuffer = await response.arrayBuffer();

//     const { error } = await supabase.storage
//       .from("item-images")
//       .upload(fileName, arrayBuffer, {
//         contentType: "image/jpeg",
//       });

//     if (error) {
//       console.log("UPLOAD ERROR:", error);
//       alert("Image upload failed");
//       return null;
//     }

//     const { data } = supabase.storage
//       .from("item-images")
//       .getPublicUrl(fileName);

//     return data.publicUrl;

//   } catch (err) {
//     console.log("CATCH ERROR:", err);
//     alert("Upload failed");
//     return null;
//   }
// };

const uploadImage = async (imageUri) => {
  try {
    if (!imageUri) return null;

    const fileName = `item-${Date.now()}.jpg`;

    // 🔥 convert to arrayBuffer (THIS IS REQUIRED FOR EXPO)
    const response = await fetch(imageUri);
    const arrayBuffer = await response.arrayBuffer();

    const { error } = await supabase.storage
      .from("items") // bucket name
      .upload(fileName, arrayBuffer, {
        contentType: "image/jpeg",
      });

    if (error) {
      console.log("UPLOAD ERROR:", error);
      alert("Image upload failed");
      return null;
    }

    const { data } = supabase.storage
      .from("items")
      .getPublicUrl(fileName);

    console.log("PUBLIC URL:", data.publicUrl);

    return data.publicUrl;

  } catch (err) {
    console.log("UPLOAD CATCH:", err);
    alert("Upload failed");
    return null;
  }
};

  // 💾 SAVE / UPDATE
  const handleSave = async () => {
    if (!name || !price || !category) {
      alert("Fill all required fields");
      return;
    }

    let payload = {
      vendor_id: parseInt(vendor_id),
      name,
      price: Number(price),
      category,
      food_type: foodType,
      description,
      is_available: available,
    };

    // 🔥 ONLY ADD IMAGE DURING CREATE
    if (!item_id) {
      const imageUrl = await uploadImage(image);
      payload.image_url = imageUrl;
    }

    let error;

    if (item_id) {
      const res = await supabase
        .from("items")
        .update(payload)
        .eq("id", item_id);
      error = res.error;
    } else {
      const res = await supabase.from("items").insert([payload]);
      error = res.error;
    }

    if (error) {
      alert(error.message);
    } else {
      alert(item_id ? "Item Updated ✅" : "Item Added ✅");

      setTimeout(() => {
        router.replace({
          pathname: "/items-list",
          params: { vendor_id },
        });
      }, 700);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

        {/* HEADER */}
        <View style={styles.headerWrapper}>
  <LinearGradient colors={["#1E63B5", "#4A90E2"]} style={styles.header}>
    
    {/* 🔙 BACK BUTTON */}
    <TouchableOpacity
      style={styles.backBtn}
      onPress={() => router.back()}
    >
      <Ionicons name="arrow-back" size={18} color="#1E63B5" />
    </TouchableOpacity>

    {/* TITLE */}
    <Text style={styles.headerTitle}>
      {item_id ? "EDIT ITEM" : "ADD ITEM"}
    </Text>

  </LinearGradient>
</View>
        <View style={styles.form}>

          <Input icon="fast-food-outline" placeholder="Item Name" value={name} onChange={setName} />
          <Input icon="cash-outline" placeholder="Price" value={price} onChange={setPrice} />

          {/* CATEGORY */}
          <View style={styles.dropdownContainer}>
            <Ionicons name="grid-outline" size={20} color="#1E63B5" />
            <Picker selectedValue={category} onValueChange={setCategory} style={styles.picker}>
              <Picker.Item label="Select Category" value="" />
              <Picker.Item label="Starters" value="starters" />
              <Picker.Item label="Main Course" value="maincourse" />
              <Picker.Item label="Curry" value="curry" />
              <Picker.Item label="Beverages" value="Beverages" />
              <Picker.Item label="Desserts" value="desserts" />
              <Picker.Item label="Snacks" value="snacks" />
            </Picker>
          </View>

          {/* VEG/NONVEG */}
          <View style={styles.foodTypeContainer}>
            <TouchableOpacity
              style={[styles.foodTypeBtn, foodType === "veg" && styles.activeVeg]}
              onPress={() => setFoodType("veg")}
            >
              <Text style={foodType === "veg" && { color: "#fff" }}>Veg</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.foodTypeBtn, foodType === "nonveg" && styles.activeNonVeg]}
              onPress={() => setFoodType("nonveg")}
            >
              <Text style={foodType === "nonveg" && { color: "#fff" }}>Non-Veg</Text>
            </TouchableOpacity>
          </View>

          <Input
            icon="document-text-outline"
            placeholder="Description"
            multiline
            value={description}
            onChange={setDescription}
          />

          {/* IMAGE */}
          <TouchableOpacity
            style={[styles.uploadBox, item_id && { opacity: 0.6 }]}
            onPress={() => {
              if (!item_id) pickImage();
            }}
            activeOpacity={item_id ? 1 : 0.7}
          >
            {image ? (
              <>
                <Image source={{ uri: image }} style={styles.preview} />
                {item_id && (
                  <Text style={styles.lockText}>
                    Image cannot be changed
                  </Text>
                )}
              </>
            ) : (
              <>
                <Ionicons name="image-outline" size={30} color="#1E63B5" />
                <Text style={styles.uploadText}>Upload Image</Text>
              </>
            )}
          </TouchableOpacity>

          {/* AVAILABILITY */}
          <View style={styles.availabilityRow}>
            <Text>{available ? "Available" : "Unavailable"}</Text>
            <Switch value={available} onValueChange={setAvailable} />
          </View>

          {/* SAVE */}
          <TouchableOpacity onPress={handleSave}>
            <LinearGradient colors={["#1E63B5", "#0B3D91"]} style={styles.saveBtn}>
              <Text style={styles.saveText}>
                {item_id ? "Update Item" : "Save Item"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* INPUT */
function Input({ icon, placeholder, multiline, value, onChange }) {
  return (
    <View style={styles.inputContainer}>
      <Ionicons name={icon} size={20} color="#1E63B5" />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#4c5156"
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        style={[styles.input, multiline && { height: 80 }]}
      />
    </View>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },

  header: {
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    paddingTop: 70,
    fontWeight: "bold",
  },

  form: { padding: 15 },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 50,
  },
headerWrapper: {
  position: "relative",
},

backBtn: {
  position: "absolute",
  left: 15,
  top: 60, // adjust based on header height

  backgroundColor: "#fff",
  padding: 8,
  borderRadius: 20,

  elevation: 5, // Android shadow
  shadowColor: "#000",
  shadowOpacity: 0.2,
  shadowRadius: 4,
},
  input: { marginLeft: 10, flex: 1 },

  dropdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
    height: 50,
  },

  picker: { flex: 1 },

  foodTypeContainer: { flexDirection: "row", marginBottom: 12 },

  foodTypeBtn: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },

  activeVeg: { backgroundColor: "#4CAF50" },
  activeNonVeg: { backgroundColor: "#E53935" },

  uploadBox: {
    height: 120,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#1E63B5",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginBottom: 15,
  },

  preview: { width: 100, height: 100, borderRadius: 10 },

  uploadText: { color: "#1E63B5", marginTop: 5 },

  lockText: {
    color: "gray",
    fontSize: 12,
    marginTop: 5,
  },

  availabilityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  saveBtn: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  saveText: {
    color: "#fff",
    fontWeight: "bold",
  },
});