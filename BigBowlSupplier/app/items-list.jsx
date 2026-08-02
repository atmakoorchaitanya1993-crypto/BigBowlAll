import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function ItemsList() {
  const { vendor_id } = useLocalSearchParams();

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // 🔥 FETCH
  const fetchItems = async () => {
    const { data, error } = await supabase
      .from("items")
      .select("*")
      .eq("vendor_id", parseInt(vendor_id));

    if (!error) setItems(data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // 🔥 FILTER LOGIC
  const filteredItems = items.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchFilter =
      filter === "all" || item.category === filter;

    return matchSearch && matchFilter;
  });

  // 🔥 TOGGLE
  const toggleAvailability = async (item) => {
    await supabase
      .from("items")
      .update({ is_available: !item.is_available })
      .eq("id", item.id);

    fetchItems();
  };

  // 🔥 DELETE
  const deleteItem = async (id) => {
    await supabase.from("items").delete().eq("id", id);
    fetchItems();
  };

  // 🔥 PDF
  const generatePDF = async () => {
    const html = `
      <html>
        <body>
          <h2>Items List</h2>
          <table border="1" cellpadding="8">
            ${filteredItems
              .map(
                (i) => `
              <tr>
                <td>${i.name}</td>
                <td>${i.price}</td>
                <td>${i.category}</td>
                <td>${i.food_type}</td>
              </tr>
            `
              )
              .join("")}
          </table>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image
        source={{
          uri:
            item.image_url ||
            "https://via.placeholder.com/100",
        }}
        style={styles.image}
      />

      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>₹{item.price}</Text>
        <Text>{item.category}</Text>

        <Text style={{ color: item.food_type === "veg" ? "green" : "red" }}>
          {item.food_type}
        </Text>
      </View>

      <View style={styles.actions}>
        <View style={styles.toggleContainer}>
  <Text
    style={[
      styles.toggleText,
      { color: item.is_available ? "green" : "red" },
    ]}
  >
    {item.is_available ? "ACTIVE" : "INACTIVE"}
  </Text>

  <Switch
    value={item.is_available}
    onValueChange={() => toggleAvailability(item)}
    thumbColor={item.is_available ? "#1E63B5" : "#ccc"}
    trackColor={{ false: "#ddd", true: "#A5C9FF" }}
    style={{ transform: [{ scaleX: 1.4 }, { scaleY: 1.4 }] }} // 🔥 BIGGER
  />
</View>

        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/add-item",
              params: { vendor_id, item_id: item.id },
            })
          }
        >
          <Ionicons name="create-outline" size={20} color="#1E63B5" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => deleteItem(item.id)}>
          <Ionicons name="trash-outline" size={20} color="red" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
     <View style={styles.headerWrapper}>
  <View style={styles.header}>

    {/* 🔙 BACK BUTTON */}
    <TouchableOpacity
      style={styles.backBtn}
      onPress={() => router.back()}
    >
      <Ionicons name="chevron-back" size={22} color="#1E63B5" />
    </TouchableOpacity>

    {/* TITLE */}
    <Text style={styles.headerTitle}>ITEMS</Text>

  </View>
</View>

      {/* SEARCH */}
      <TextInput
        placeholder="Search items..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* FILTER */}
      <View style={styles.filterRow}>
        {["all", "starters", "maincourse", "snacks", "Beverages","desserts"].map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.filterBtn,
              filter === cat && { backgroundColor: "#1E63B5" },
            ]}
            onPress={() => setFilter(cat)}
          >
            <Text
              style={{
                color: filter === cat ? "#fff" : "#1E63B5",
              }}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* PDF */}
      <TouchableOpacity style={styles.pdfBtn} onPress={generatePDF}>
        <Text style={{ color: "#fff" }}>Download PDF</Text>
      </TouchableOpacity>

      {/* LIST */}
      <FlatList
        data={filteredItems}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
      />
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
  },

  headerTitle: { color: "#fff", fontSize: 22,paddingTop:40, fontWeight: "bold" },

  search: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
  borderColor: "#021739",
  },

  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
  },

  filterBtn: {
    padding: 8,
    borderWidth: 1,
    borderColor: "#1E63B5",
    borderRadius: 10,
    margin: 5,
  },
headerWrapper: {
  position: "relative",
},

backBtn: {
  position: "absolute",
  left: 15,
  top: 60,

  backgroundColor: "#fff",
  padding: 8,
  borderRadius: 20,

  elevation: 5,
  shadowColor: "#000",
  shadowOpacity: 0.2,
  shadowRadius: 4,
},
  pdfBtn: {
    backgroundColor: "#1E63B5",
    margin: 15,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },toggleContainer: {
  alignItems: "center",
  gap: 6,
},

toggleText: {
  fontSize: 12,
  fontWeight: "bold",
},

  image: { width: 70, height: 70, borderRadius: 10 },

  details: { flex: 1, marginLeft: 10 },

  name: { fontWeight: "bold" },

  actions: { justifyContent: "space-between" },
});