import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Menu() {
  const router = useRouter();
  const params = useLocalSearchParams(); // 🔥 RECEIVE PREVIOUS PARAMS

  const [selectedVeg, setSelectedVeg] = useState(null);
  const [selectedNonVeg, setSelectedNonVeg] = useState(null);

  const renderRow = (label, value) => (
    <View style={styles.rowLine}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );

  const renderCard = (data, selected, setSelected) => {
    const isSelected = selected === data.id;

    return (
      <View style={[styles.card, isSelected && styles.selectedCard]}>
        <LinearGradient
          colors={
            data.name === "Silver"
              ? ["#E5E5E5", "#C0C0C0"]
              : data.name === "Gold"
              ? ["#FFD700", "#FFC107"]
              : ["#E0B084", "#C48A5A"]
          }
          style={styles.ribbon}
        >
          <Text style={styles.ribbonText}>{data.name}</Text>
        </LinearGradient>

        <Text style={styles.price}>{data.price} per plate</Text>

        {renderRow("Starters", data.starters)}
        {renderRow("Main Course", data.main)}
        {renderRow("Breads", data.breads)}
        {renderRow("Rice", data.rice)}
        {renderRow("Biryani", data.biryani)}
        {renderRow("Beverages", data.beverages)}
        {renderRow("Desserts", data.desserts)}
        {renderRow("Accompaniments", data.accompaniments)}
        {renderRow("Total Items", data.total)}

        <TouchableOpacity
          style={styles.selectBtn}
          onPress={() => setSelected(data.id)}
        >
          <Text style={styles.selectText}>
            {isSelected ? "Selected" : "Select Package"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

const vegData = [

{ id:"Silver", name:"Silver", price:300, starters:2, main:8, breads:2, rice:1, biryani:1, beverages:1, desserts:2, accompaniments:5, total:22 },

{ id:"Gold", name:"Gold", price:550, starters:3, main:10, breads:2, rice:2, biryani:2, beverages:2, desserts:3, accompaniments:5, total:29 },

{ id:"Premium", name:"Premium", price:800, starters:4, main:12, breads:3, rice:2, biryani:3, beverages:3, desserts:4, accompaniments:5, total:36 },

];
  const nonVegData = [

{ id:"Silver", name:"Silver", price:400, starters:3, main:8, breads:2, rice:1, biryani:1, beverages:1, desserts:2, accompaniments:5, total:23 },

{ id:"Gold", name:"Gold", price:650, starters:4, main:10, breads:2, rice:2, biryani:2, beverages:2, desserts:3, accompaniments:5, total:30 },

{ id:"Premium", name:"Premium", price:900, starters:5, main:12, breads:3, rice:2, biryani:3, beverages:3, desserts:4, accompaniments:5, total:37 },

];
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        <View style={{ height: 60 }} />

        <Text style={styles.mainHeading}>Catering Packages</Text>

        <Text style={styles.sectionTitle}>🍽 Vegetarian Packages</Text>
        <View style={styles.row}>
          {vegData.map((item) =>
            renderCard(item, selectedVeg, setSelectedVeg)
          )}
        </View>

        <Text style={styles.sectionTitle}>🍗 Non-Veg Packages</Text>
        <View style={styles.row}>
          {nonVegData.map((item) =>
            renderCard(item, selectedNonVeg, setSelectedNonVeg)
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.continueBtn,
            (!selectedVeg || !selectedNonVeg) && { opacity: 0.5 },
          ]}
          disabled={!selectedVeg || !selectedNonVeg}
          onPress={() =>
            router.push({
              pathname: "/itemSelection",
              params: {
                ...params,             // 🔥 CRITICAL FIX
                vegPackage: selectedVeg,
                nonVegPackage: selectedNonVeg,
                step: "veg",
              },
            })
          }
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  mainHeading: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", textAlign: "center", marginVertical: 15 },
  row: { flexDirection: "row", justifyContent: "space-around", marginBottom: 25 },
  card: { width: 150, backgroundColor: "#fff", borderRadius: 15, padding: 10, elevation: 3 },
  selectedCard: { borderWidth: 2, borderColor: "#F7B500" },
  ribbon: { paddingVertical: 6, borderRadius: 10, alignItems: "center", marginBottom: 8 },
  ribbonText: { fontWeight: "bold" },
  price: { fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  rowLine: { flexDirection: "row", justifyContent: "space-between", marginVertical: 2 },
  rowLabel: { fontSize: 11 },
  rowValue: { fontSize: 11, fontWeight: "600" },
  selectBtn: { backgroundColor: "#FFD700", padding: 6, borderRadius: 20, alignItems: "center", marginTop: 8 },
  selectText: { fontWeight: "600" },
  continueBtn: { backgroundColor: "#F7B500", marginHorizontal: 60, padding: 15, borderRadius: 30, alignItems: "center", marginTop: 25 },
  continueText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});