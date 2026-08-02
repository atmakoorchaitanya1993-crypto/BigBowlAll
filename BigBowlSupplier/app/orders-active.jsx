import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function OrdersActive() {
  const { vendor_id } = useLocalSearchParams();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from("user_orders")
      .select("*")
      .eq("vendor_id", vendor_id)
      .eq("status", "accepted");

    setOrders(data || []);
  };

  const completeOrder = async (id) => {
    await supabase
      .from("user_orders")
      .update({ status: "completed" })
      .eq("id", id);

    alert("Order Completed ✅");
    fetchOrders();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

        <Text style={styles.header}>ACTIVE ORDERS</Text>

        {orders.map((item) => (
          <View key={item.id} style={styles.card}>

            <Text>📞 {item.user_phone}</Text>
            <Text>🍽 Plates: {item.veg_plates + item.nonveg_plates}</Text>
            <Text>📅 {item.event_date}</Text>

            <TouchableOpacity
              style={styles.complete}
              onPress={() => completeOrder(item.id)}
            >
              <Text style={styles.btnText}>Mark Completed</Text>
            </TouchableOpacity>

          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },

  header: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    margin: 15,
  },

  card: {
    backgroundColor: "#fff",
    margin: 10,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E6F0",
  },

  complete: {
    backgroundColor: "#1E63B5",
    padding: 10,
    marginTop: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  btnText: { color: "#fff" },
});