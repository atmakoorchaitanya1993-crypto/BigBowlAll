import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase"; // adjust path

const { width } = Dimensions.get("window");

export default function Dashboard() {
  const { business_name, vendor_id } = useLocalSearchParams();

  const [menuVisible, setMenuVisible] = useState(false);

  // 🔥 STATES
  const [ordersCount, setOrdersCount] = useState(0);
const [earnings, setEarnings] = useState(0);
const [itemsCount, setItemsCount] = useState(0);

const [pendingCount, setPendingCount] = useState(0);
const [preparingCount, setPreparingCount] = useState(0);
  useEffect(() => {
    if (vendor_id) {
      fetchDashboard();
    }
  }, [vendor_id]);

 async function fetchDashboard() {

  try {

    console.log(
      "🔥 DASHBOARD VENDOR:",
      vendor_id
    );

    // 🔥 TOTAL ITEMS OF VENDOR
    const {
      count: items
    } = await supabase

      .from("items")

      .select("*", {
        count: "exact",
        head: true
      })

      .eq(
        "vendor_id",
        parseInt(vendor_id)
      );

    setItemsCount(items || 0);
// 🔥 PENDING COUNT
const {
  data: pendingItems
} = await supabase

  .from("order_items")

  .select("order_id")

  .eq(
    "vendor_id",
    parseInt(vendor_id)
  )

  .eq(
    "status",
    "pending"
  );

// 🔥 PREPARING COUNT
const {
  data: preparingItems
} = await supabase

  .from("order_items")

  .select("order_id")

  .eq(
    "vendor_id",
    parseInt(vendor_id)
  )

  .eq(
    "status",
    "preparing"
  );

const pendingOrders = [
  ...new Set(
    pendingItems?.map(
      i => i.order_id
    )
  )
];

const preparingOrders = [
  ...new Set(
    preparingItems?.map(
      i => i.order_id
    )
  )
];

setPendingCount(
  pendingOrders.length
);

setPreparingCount(
  preparingOrders.length
);
    // 🔥 DELIVERED ORDER ITEMS
    const {
      data: deliveredItems,
      error
    } = await supabase

      .from("order_items")

      .select("*")

      .eq(
        "vendor_id",
        parseInt(vendor_id)
      )

      .eq(
        "status",
        "delivered"
      );

    console.log(
      "🔥 DELIVERED ITEMS:",
      deliveredItems
    );

    console.log(
      "🔥 DELIVERED ERROR:",
      error
    );

    if (
      !deliveredItems ||
      deliveredItems.length === 0
    ) {

      setOrdersCount(0);
      setEarnings(0);
      return;

    }

    // 🔥 UNIQUE ORDERS COUNT
    const uniqueOrders =
      [
        ...new Set(
          deliveredItems.map(
            item => item.order_id
          )
        )
      ];

    setOrdersCount(
      uniqueOrders.length
    );

    // 🔥 FETCH ORDERS
    const {
      data: ordersData
    } = await supabase

      .from("orders_users")

      .select(`
        id,
        veg_plates,
        nonveg_plates
      `)

      .in(
        "id",
        uniqueOrders
      );

    console.log(
      "🔥 ORDERS DATA:",
      ordersData
    );

    // 🔥 TOTAL EARNINGS
    let totalEarnings = 0;

    deliveredItems.forEach(item => {

      const order =
        ordersData.find(
          o => o.id === item.order_id
        );

      if (!order) return;

      // 🔥 TOTAL PLATES
      const totalPlates =
        Number(order.veg_plates || 0)
        +
        Number(order.nonveg_plates || 0);

      // 🔥 ITEM TOTAL
      const itemTotal =
        Number(item.price || 0)
        *
        totalPlates;

      totalEarnings += itemTotal;

    });

    setEarnings(
      Math.round(totalEarnings)
    );

  } catch (err) {

    console.log(
      "🔥 DASHBOARD ERROR:",
      err
    );

  }

}

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Welcome 👋</Text>
            <Text style={styles.name}>
              {business_name || "Welcome Vendor"}
            </Text>
          </View>

          <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
            <Ionicons name="person-circle-outline" size={30} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* MENU */}
        {menuVisible && (
          <View style={styles.menu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() =>
                router.push({
                  pathname: "/profile",
                  params: { vendor_id },
                })
              }
            >
              <Ionicons name="person-outline" size={18} color="#1E63B5" />
              <Text style={styles.menuText}>Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() =>
                router.push({
                  pathname: "/vendor-details",
                  params: { vendor_id },
                })
              }
            >
              <Ionicons name="business-outline" size={18} color="#1E63B5" />
              <Text style={styles.menuText}>Vendor Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.replace("/login")}
            >
              <Ionicons name="log-out-outline" size={18} color="red" />
              <Text style={[styles.menuText, { color: "red" }]}>
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 🔥 STATS */}
        {/* 🔥 DASHBOARD CARDS */}
<View style={styles.dashboardGrid}>

  {/* 🔥 PENDING */}
  <TouchableOpacity
    style={styles.pendingCard}
    onPress={() =>
      router.push({
        pathname: "/ordersprocessing",
        params: { vendor_id }
      })
    }
  >

    <Ionicons
      name="time-outline"
      size={32}
      color="#92400E"
    />

    <Text style={styles.cardValue}>
      {pendingCount}
    </Text>

    <Text style={styles.cardTitle}>
      Pending Orders
    </Text>

  </TouchableOpacity>

  {/* 🔥 PREPARING */}
  <TouchableOpacity
    style={styles.preparingCard}
    onPress={() =>
      router.push({
        pathname: "/preparingorders",
        params: { vendor_id }
      })
    }
  >

    <Ionicons
      name="restaurant-outline"
      size={32}
      color="#9A3412"
    />

    <Text style={styles.cardValue}>
      {preparingCount}
    </Text>

    <Text style={styles.cardTitle}>
      Preparing Orders
    </Text>

  </TouchableOpacity>

  {/* 🔥 DELIVERED */}
  <TouchableOpacity
    style={styles.deliveredCard}
    onPress={() =>
      router.push({
        pathname: "/deliveredorders",
        params: { vendor_id }
      })
    }
  >

    <Ionicons
      name="checkmark-done-outline"
      size={32}
      color="#166534"
    />

    <Text style={styles.cardValue}>
      {ordersCount}
    </Text>

    <Text style={styles.cardTitle}>
      Delivered Orders
    </Text>

  </TouchableOpacity>

  {/* 🔥 EARNINGS */}
  <View style={styles.earningsCard}>

    <Ionicons
      name="cash-outline"
      size={32}
      color="#6D28D9"
    />

    <Text style={styles.cardValue}>
      ₹{earnings}
    </Text>

    <Text style={styles.cardTitle}>
      Total Earnings
    </Text>

  </View>

  {/* 🔥 ITEMS */}
  <View style={styles.itemsCard}>

    <Ionicons
      name="fast-food-outline"
      size={34}
      color="#1D4ED8"
    />

    <Text style={styles.cardValue}>
      {itemsCount}
    </Text>

    <Text style={styles.cardTitle}>
      Total Menu Items
    </Text>

  </View>

</View>
        {/* QUICK ACTIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <BigCard
            title="Add Items"
            subtitle="Manage your menu"
            icon="add-circle"
            onPress={() =>
              router.push({
                pathname: "/add-item",
                params: { vendor_id },
              })
            }
          />

          <BigCard
            title="Orders"
            subtitle="Manage orders"
            icon="cart"
            onPress={() => router.push("/orders")}
          />
        </View>

        {/* LIST */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Manage</Text>

          <ListItem
            title="Items List"
            icon="list-outline"
            onPress={() =>
              router.push({
                pathname: "/items-list",
                params: { vendor_id },
              })
            }
          />

       

<ListItem
  title="Preparing Orders"
  icon="restaurant-outline"
  onPress={() =>
    router.push({
      pathname: "/preparingorders",
      params: {
        vendor_id,
      },
    })
  }
/>

<ListItem
  title="Delivered Orders"
  icon="checkmark-done-outline"
  onPress={() =>
    router.push({
      pathname: "/deliveredorders",
      params: {
        vendor_id,
      },
    })
  }
/>

          <ListItem
            title="Earnings Details"
            icon="cash-outline"
            onPress={() => router.push("/earnings")}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={20} color="#1E63B5" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function BigCard({ title, subtitle, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.bigCard} onPress={onPress}>
      <Ionicons name={icon} size={28} color="#1E63B5" />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.bigTitle}>{title}</Text>
        <Text style={styles.bigSub}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#aaa" />
    </TouchableOpacity>
  );
}

function ListItem({ title, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.listItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color="#1E63B5" />
      <Text style={styles.listText}>{title}</Text>
      <Ionicons name="chevron-forward" size={18} color="#aaa" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },

  header: {
    backgroundColor: "#1E63B5",
    padding: 20,
    paddingTop: 70,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  welcome: { color: "#fff", fontSize: 16 },
  name: { color: "#fff", fontSize: 22, fontWeight: "bold" },
dashboardGrid:{
  flexDirection:"row",
  flexWrap:"wrap",
  justifyContent:"space-between",
  paddingHorizontal:10,
  marginTop:20
},

pendingCard:{
  width:"48%",
  backgroundColor:"#FEF3C7",
  borderRadius:20,
  paddingVertical:14,
  paddingHorizontal:14,
  marginBottom:12,
  elevation:3,
  minHeight:120
},

preparingCard:{
  width:"48%",
  backgroundColor:"#FED7AA",
  borderRadius:20,
  paddingVertical:14,
  paddingHorizontal:14,
  marginBottom:12,
  elevation:3,
  minHeight:120
},

deliveredCard:{
  width:"48%",
  backgroundColor:"#DCFCE7",
  borderRadius:20,
  paddingVertical:14,
  paddingHorizontal:14,
  marginBottom:12,
  elevation:3,
  minHeight:120
},

earningsCard:{
  width:"48%",
  backgroundColor:"#E9D5FF",
  borderRadius:20,
  paddingVertical:14,
  paddingHorizontal:14,
  marginBottom:12,
  elevation:3,
  minHeight:120
},

itemsCard:{
  width:"100%",
  backgroundColor:"#DBEAFE",
  borderRadius:20,
  paddingVertical:16,
  paddingHorizontal:16,
  marginBottom:12,
  elevation:3,
  minHeight:105
},

cardValue:{
  fontSize:24,
  fontWeight:"900",
  color:"#111827",
  marginTop:10
},

cardTitle:{
  fontSize:12,
  fontWeight:"900",
  color:"#374151",
  marginTop:4
},

  section: { marginTop: 25, paddingHorizontal: 15 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#2E4A7D", marginBottom: 10 },

  bigCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E6F0",
  },

  bigTitle: { fontSize: 15, fontWeight: "bold" },
  bigSub: { fontSize: 12, color: "#777" },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E0E6F0",
  },

  listText: { flex: 1, marginLeft: 10, fontSize: 14, fontWeight: "500" },

  menu: {
    position: "absolute",
    top: 110,
    right: 15,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    width: 180,
    elevation: 10,
    zIndex: 999,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },

  menuText: { marginLeft: 10, fontSize: 14, fontWeight: "500" },
});