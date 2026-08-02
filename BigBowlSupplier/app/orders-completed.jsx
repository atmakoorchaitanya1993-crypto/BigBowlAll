import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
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

export default function OrdersCompleted() {
  const { vendor_id } = useLocalSearchParams();
  const [orders, setOrders] = useState([]);
  const [weeklyTotal, setWeeklyTotal] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from("earnings")
      .select("*")
      .eq("vendor_id", vendor_id)
      .order("created_at", { ascending: false });

    if (!data) return;

    setOrders(data);

    // ✅ Weekly total
    let total = 0;
    const now = new Date();

    data.forEach((item) => {
      const date = new Date(item.created_at);
      if ((now - date) / (1000 * 60 * 60 * 24) <= 7) {
        total += item.net_amount;
      }
    });

    setWeeklyTotal(total);
  };

  // 📄 PDF DOWNLOAD
  const downloadReport = async () => {
    let rows = "";

    orders.forEach((o) => {
      rows += `
        <tr>
          <td>${o.order_id}</td>
          <td>${o.total_amount}</td>
          <td>${o.gst}</td>
          <td>${o.platform_fee}</td>
          <td>${o.processing_fee}</td>
          <td>${o.net_amount}</td>
        </tr>
      `;
    });

    const html = `
      <html>
        <body>
          <h2>Big Bowl - Earnings Report</h2>
          <table border="1" cellpadding="8" width="100%">
            <tr>
              <th>Order</th>
              <th>Total</th>
              <th>GST</th>
              <th>Platform</th>
              <th>Processing</th>
              <th>Net</th>
            </tr>
            ${rows}
          </table>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

        {/* HEADER */}
        <View style={styles.headerWrapper}>
  <View style={styles.header}>

    {/* 🔙 BACK BUTTON */}
    <TouchableOpacity
      style={styles.backBtn}
      onPress={() => router.back()}
    >
      <Ionicons name="arrow-back" size={18} color="#2F6EB5" />
    </TouchableOpacity>

    {/* TITLE */}
    <Text style={styles.headerText}>COMPLETED ORDERS</Text>

  </View>
</View>

        {/* WEEKLY TOTAL */}
        <View style={styles.summary}>
          <Text style={styles.weekly}>
            Weekly Total: ₹{weeklyTotal.toFixed(0)}
          </Text>

          <TouchableOpacity style={styles.downloadBtn} onPress={downloadReport}>
            <Ionicons name="download-outline" size={18} color="#fff" />
            <Text style={styles.downloadText}>Download Report</Text>
          </TouchableOpacity>
        </View>

        {/* CARDS */}
        {orders.map((item) => (
          <View key={item.id} style={styles.card}>

            {/* TOP */}
            <View style={styles.rowBetween}>
              <Text style={styles.orderTitle}>
                Order #{item.order_id}
              </Text>
              <Text style={styles.paid}>PAID</Text>
            </View>

            <Text style={styles.name}>👤 Customer</Text>

            <View style={styles.rowBetween}>
              <Text>🍽 Plates: --</Text>
              <Text>₹--/plate</Text>
            </View>

            <Text style={styles.total}>
              Total: ₹{item.total_amount}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.sub}>GST: ₹{item.gst}</Text>
            <Text style={styles.sub}>Platform: ₹{item.platform_fee}</Text>
            <Text style={styles.sub}>Processing: ₹{item.processing_fee}</Text>

            <Text style={styles.net}>
              You Get: ₹{item.net_amount}
            </Text>

          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#EEF2F7" },

  header: {
    height: 120,
    backgroundColor: "#2F6EB5",
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 40,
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
  summary: {
    alignItems: "center",
    marginVertical: 15,
  },

  weekly: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },

  downloadBtn: {
    flexDirection: "row",
    backgroundColor: "#2F6EB5",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  downloadText: {
    color: "#fff",
    marginLeft: 5,
    fontWeight: "600",
  },

  card: {
    backgroundColor: "#fff",
    margin: 10,
    padding: 15,
    borderRadius: 15,
    elevation: 3,

    borderWidth: 1,
    borderColor: "#E0E6F0",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  orderTitle: {
    fontWeight: "bold",
    color: "#2E4A7D",
  },

  paid: {
    color: "green",
    fontWeight: "bold",
  },

  name: {
    marginTop: 5,
  },

  total: {
    fontWeight: "bold",
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 8,
  },

  sub: {
    color: "#555",
  },

  net: {
    marginTop: 5,
    fontWeight: "bold",
    color: "#2F6EB5",
  },
});