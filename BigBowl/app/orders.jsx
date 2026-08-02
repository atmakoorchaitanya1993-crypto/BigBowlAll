import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Orders() {

  const router = useRouter();

  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {

    const { data: ordersData, error } = await supabase
      .from("orders_users")
      .select("*")
      .order("id", { ascending: false });

    if (error || !ordersData) {
      console.log(error);
      return;
    }

    // 🔥 FETCH ORDER ITEMS
    for (let order of ordersData) {

      const { data: itemsData } = await supabase
        .from("order_items")
        .select(`
          *,
          items(
            id,
            name,
            category,
            food_type
          )
        `)
        .eq("order_id", order.id);

      order.itemsList = itemsData || [];
    }

    setOrders(ordersData);
  }

  // 🔥 GROUP CATEGORY
  function groupByCategory(items = []) {

    let grouped = {};

    items.forEach(item => {

      const category =
        item?.items?.category || "Others";

      if (!grouped[category]) {
        grouped[category] = [];
      }

      grouped[category].push(item);
    });

    return grouped;
  }

  // 🔥 ORDER TYPE
  function getOrderType(type){

    if(type === "partybox"){
      return "🎉 Party Box";
    }

    if(type === "mealbox"){
      return "🍱 Meal Box";
    }

    if(type === "snackbox"){
      return "🍟 Snacks Box";
    }

    return "🍽 Catering";
  }

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 30
        }}
      >

        <Text style={styles.pageTitle}>
          My Orders
        </Text>

        {orders.map(order => {

          const vegPlates =
            order.veg_plates || 0;

          const nonVegPlates =
            order.nonveg_plates || 0;

          const allItems =
            order.itemsList || [];

          // 🔥 VEG ITEMS
          const vegItems =
            allItems.filter(item => {

              const category =
                item?.items?.category
                  ?.toLowerCase()
                  ?.replaceAll(" ", "");

              return (
                item?.items?.food_type === "veg"
                ||
                category === "beverages"
                ||
                category === "desserts"
              );
            });

          // 🔥 NONVEG ITEMS
          const nonVegItems =
            allItems.filter(item => {

              const category =
                item?.items?.category
                  ?.toLowerCase()
                  ?.replaceAll(" ", "");

              return (
                item?.items?.food_type === "nonveg"
                ||
                category === "beverages"
                ||
                category === "desserts"
              );
            });

          const vegGrouped =
            groupByCategory(vegItems);

          const nonVegGrouped =
            groupByCategory(nonVegItems);

          return (

            <View
              key={order.id}
              style={styles.card}
            >

              {/* 🔥 TOP */}
              <View style={styles.topRow}>

                <View>

                  <Text style={styles.orderType}>
                    {getOrderType(order.order_type)}
                  </Text>

                  <Text style={styles.orderId}>
                    Order #{order.id}
                  </Text>

                </View>

                <View style={styles.statusBox}>

                  <Text style={styles.status}>
                    {order.status || "Pending"}
                  </Text>

                </View>

              </View>

              {/* 🔥 EVENT + DELIVERY DETAILS */}
<View style={styles.infoCard}>

  <View style={styles.infoColumns}>

    {/* 🔥 LEFT */}
    <View style={styles.infoColumn}>

      <Text style={styles.infoHeading}>
        Event Details
      </Text>

      <RowText
        label="📅 Date"
        value={
          order.event_date
          ? new Date(
              order.event_date
            ).toDateString()
          : "-"
        }
      />

      <RowText
        label="⏰ Time"
        value={order.event_time || "-"}
      />

      <RowText
        label="🎉 Occasion"
        value={order.event_type || "-"}
      />

      <RowText
        label="🍽 Meal"
        value={order.meal_type || "-"}
      />

    </View>

    {/* 🔥 RIGHT */}
    <View style={styles.infoColumn}>

      <Text style={styles.infoHeading}>
        Delivery Details
      </Text>

      <RowText
        label="📍 Address"
        value={
          order.delivery_address || "-"
        }
      />

      <RowText
        label="🏙 City"
        value={order.city || "-"}
      />

      <RowText
        label="🗺 State"
        value={order.state || "-"}
      />

      <RowText
        label="📦 Status"
        value={order.status || "-"}
      />

    </View>

  </View>

</View>

              {/* 🔥 PLATES */}
              <View style={styles.platesRow}>

                <View style={styles.smallBadgeGreen}>
                  <Text style={styles.smallBadgeText}>
                    🌿 {vegPlates}
                  </Text>
                </View>

                <View style={styles.smallBadgeRed}>
                  <Text style={styles.smallBadgeText}>
                    🍗 {nonVegPlates}
                  </Text>
                </View>

                <View style={styles.smallBadgeBlue}>
                  <Text style={styles.smallBadgeText}>
                    Total {vegPlates + nonVegPlates}
                  </Text>
                </View>

              </View>

              {/* 🔥 VEG PACKAGE */}
              <View style={styles.packageBox}>

                <View style={styles.packageHeader}>

                  <Text style={styles.vegTitle}>
                    🌿 {order.veg_package}
                  </Text>

                  <Text style={styles.packagePlate}>
                    {vegPlates} Plates
                  </Text>

                </View>

                {Object.keys(vegGrouped).map(category => (

                  <View
                    key={category}
                    style={styles.categoryBlock}
                  >

                    <Text style={styles.categoryTitle}>
                      {category}
                    </Text>

                    <View style={styles.grid}>

                      {vegGrouped[category].map(item => (

                        <View
                          key={item.id}
                          style={styles.itemChip}
                        >

                          <Text style={styles.chipText}>
                            {item.items?.name}
                          </Text>

                        </View>

                      ))}

                    </View>

                  </View>

                ))}

              </View>

              {/* 🔥 NONVEG PACKAGE */}
              <View style={styles.packageBox}>

                <View style={styles.packageHeader}>

                  <Text style={styles.nonVegTitle}>
                    🍗 {order.nonveg_package}
                  </Text>

                  <Text style={styles.packagePlate}>
                    {nonVegPlates} Plates
                  </Text>

                </View>

                {Object.keys(nonVegGrouped).map(category => (

                  <View
                    key={category}
                    style={styles.categoryBlock}
                  >

                    <Text style={styles.categoryTitle}>
                      {category}
                    </Text>

                    <View style={styles.grid}>

                      {nonVegGrouped[category].map(item => (

                        <View
                          key={item.id}
                          style={styles.itemChip}
                        >

                          <Text style={styles.chipText}>
                            {item.items?.name}
                          </Text>

                        </View>

                      ))}

                    </View>

                  </View>

                ))}

              </View>

              {/* 🔥 BILL */}
              <View style={styles.billBox}>

                <Text style={styles.billTitle}>
                  Payment Summary
                </Text>

                <Row
                  label="Veg Total"
                  value={order.veg_total}
                />

                <Row
                  label="Non-Veg Total"
                  value={order.nonveg_total}
                />

                <Row
                  label="GST"
                  value={order.gst}
                />

                <Row
                  label="Delivery"
                  value={order.delivery_charge}
                />

                <View style={styles.divider} />

                <Row
                  label="Grand Total"
                  value={order.grand_total}
                  bold
                />

              </View>

              {/* 🔥 DOWNLOAD */}
              <TouchableOpacity
                style={styles.invoiceBtn}
                activeOpacity={0.9}
                onPress={() => {

                  router.push({
                    pathname:"/invoice",
                    params:{
                      order:
                      JSON.stringify(order)
                    }
                  });

                }}
              >

                <Text style={styles.invoiceBtnText}>
                  ⬇ Download Invoice
                </Text>

              </TouchableOpacity>

            </View>

          );

        })}

      </ScrollView>

    </SafeAreaView>

  );
}

// 🔥 ROW
function Row({ label, value, bold }) {

  return (

    <View style={styles.row}>

      <Text style={{
        fontSize: 12,
        fontWeight: bold ? "900" : "700"
      }}>
        {label}
      </Text>

      <Text style={{
        fontSize: 12,
        fontWeight: bold ? "900" : "700"
      }}>
        ₹{value || 0}
      </Text>

    </View>

  );
}

// 🔥 INFO ROW
function RowText({ label, value }) {

  return (

    <View style={{
      marginBottom: 7
    }}>

      <Text style={{
        fontSize: 11,
        fontWeight: "800",
        color: "#666"
      }}>
        {label}
      </Text>

      <Text style={{
        fontSize: 12,
        fontWeight: "700",
        color: "#111"
      }}>
        {value}
      </Text>

    </View>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F5F7FB"
  },
infoColumns:{
flexDirection:"row",
justifyContent:"space-between"
},

infoColumn:{
flex:1
},

infoHeading:{
fontSize:14,
fontWeight:"900",
marginBottom:10,
color:"#C2410C"
},
  pageTitle: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 60,
    marginBottom: 18,
    color: "#111"
  },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginBottom: 16,
    borderRadius: 20,
    padding: 14,
    elevation: 4
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  orderType: {
    fontSize: 17,
    fontWeight: "900",
    color: "#111827"
  },

  orderId: {
    fontSize: 11,
    color: "#666",
    marginTop: 3
  },

  statusBox: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20
  },

  status: {
    fontSize: 11,
    fontWeight: "900",
    color: "#B45309"
  },

  infoCard: {
    backgroundColor: "#FFF7ED",
    padding: 12,
    borderRadius: 14,
    marginTop: 12
  },

  platesRow: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 8
  },

  smallBadgeGreen: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 6
  },

  smallBadgeRed: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 6
  },

  smallBadgeBlue: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20
  },

  smallBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#111"
  },

  packageBox: {
    marginTop: 12
  },

  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8
  },

  vegTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#15803D",
    flex: 1
  },

  nonVegTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#DC2626",
    flex: 1
  },

  packagePlate: {
    fontSize: 11,
    fontWeight: "800",
    color: "#555"
  },

  categoryBlock: {
    marginBottom: 10
  },

  categoryTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#7C2D12",
    marginBottom: 6,
    textTransform: "capitalize"
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },

  itemChip: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 6,
    marginBottom: 6
  },

  chipText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#111827"
  },

  billBox: {
    marginTop: 12,
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 14
  },

  billTitle: {
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 8,
    color: "#111827"
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 8
  },

  invoiceBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 14
  },

  invoiceBtnText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 14
  }

});