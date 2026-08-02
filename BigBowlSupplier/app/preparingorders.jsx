import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../lib/supabase";

export default function PreparingOrders() {

  const params =
    useLocalSearchParams();

  const vendor_id =
    params.vendor_id || 1;

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  // 🔥 FETCH
  async function fetchOrders() {

    try {

      setLoading(true);

      // 🔥 ORDER ITEMS
     const {
  data: orderItems,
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
    "preparing"
  );

console.log(
  "PREPARING ITEMS:",
  orderItems
);

console.log(
  "PREPARING ERROR:",
  error
);

      // 🔥 ORDER IDS
      const orderIds =
        [...new Set(
          orderItems.map(
            i => i.order_id
          )
        )];

      // 🔥 ORDERS
      const { data: ordersData }
        = await supabase

          .from("orders_users")

          .select("*")

          .in("id", orderIds);

      // 🔥 ITEMS
      const itemIds =
        orderItems.map(
          i => i.item_id
        );

      const { data: itemsData }
        = await supabase

          .from("items")

          .select("*")

          .in("id", itemIds);

      // 🔥 GROUPED
      const grouped = {};

      orderItems.forEach(orderItem => {

        const order =
          ordersData.find(
            o => o.id ===
            orderItem.order_id
          );

        const item =
          itemsData.find(
            i => i.id ===
            orderItem.item_id
          );

        if (!order || !item) return;

        const orderId =
          order.id;

        if (!grouped[orderId]) {

          grouped[orderId] = {

            ...order,

            items: [],

            totalAmount: 0

          };

        }

        // 🔥 TOTAL
        const totalPlates =
          Number(order.veg_plates || 0)
          +
          Number(order.nonveg_plates || 0);

        const itemTotal =
          Number(orderItem.price || 0)
          *
          totalPlates;

        grouped[orderId]
          .totalAmount += itemTotal;

        grouped[orderId]
          .items
          .push({

            ...orderItem,

            itemDetails: item,

            itemTotal

          });

      });

      setOrders(
        Object.values(grouped)
      );

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }

  }

  // 🔥 DELIVER
  async function markDelivered(
    orderId
  ) {

    try {

      await supabase

        .from("order_items")

        .update({
          status: "delivered"
        })

        .eq("order_id", orderId)

        .eq(
          "vendor_id",
          parseInt(vendor_id)
        );

      await supabase

        .from("orders_users")

        .update({
          status: "delivered"
        })

        .eq("id", orderId);

      fetchOrders();

    } catch (err) {

      console.log(err);

    }

  }

  if (loading) {

    return (

      <SafeAreaView
        style={styles.loader}
      >

        <ActivityIndicator
          size="large"
          color="#EA580C"
        />

      </SafeAreaView>

    );

  }

  return (

    <SafeAreaView
      style={styles.container}
    >

      <ScrollView>

        {/* 🔥 HEADER */}
        <View style={styles.header}>

          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >

            <Ionicons
              name="chevron-back"
              size={22}
              color="#EA580C"
            />

          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Preparing Orders
          </Text>

        </View>

        {/* 🔥 ORDERS */}
        {orders.map(order => {

          const totalPlates =
            Number(order.veg_plates || 0)
            +
            Number(order.nonveg_plates || 0);

          return (

            <View
              key={order.id}
              style={styles.card}
            >

              {/* 🔥 TOP */}
              <View style={styles.topRow}>

                <View>

                  <Text style={styles.orderId}>
                    Order #{order.id}
                  </Text>

                  <Text style={styles.type}>
                    {order.order_type}
                  </Text>

                </View>

                <View style={styles.statusBox}>

                  <Text style={styles.statusText}>
                    Preparing
                  </Text>

                </View>

              </View>

              {/* 🔥 EVENT DETAILS */}
              <View style={styles.detailsBox}>

                <Text style={styles.detail}>
                  📅 {order.event_date}
                </Text>

                <Text style={styles.detail}>
                  ⏰ {order.event_time}
                </Text>

                <Text style={styles.detail}>
                  🎉 {order.event_type}
                </Text>

                <Text style={styles.detail}>
                  🍽 {order.meal_type}
                </Text>

                <Text style={styles.detail}>
                  📍 {order.delivery_address}
                </Text>

                <Text style={styles.detail}>
                  🏙 {order.city},
                  {" "}
                  {order.state}
                </Text>

              </View>

              {/* 🔥 ITEMS */}
              <Text style={styles.sectionTitle}>
                Order Items
              </Text>

              <View style={styles.grid}>

  {order.items.map(item => (

    <View
      key={item.id}
      style={styles.gridCard}
    >

      <Text style={styles.itemName}>
        {item.itemDetails.name}
      </Text>

      <Text style={styles.itemCategory}>
        {item.itemDetails.category}
      </Text>

      <Text style={styles.itemPrice}>
        ₹{item.price}
        {" × "}
        {totalPlates}
      </Text>

      <Text style={styles.itemTotal}>
        ₹{item.itemTotal}
      </Text>

    </View>

  ))}

</View>

              {/* 🔥 TOTAL */}
              <View style={styles.totalBox}>

                <Text style={styles.totalText}>
                  Vendor Total :
                  ₹{order.totalAmount}
                </Text>

              </View>

              {/* 🔥 BUTTON */}
              <TouchableOpacity

                style={styles.deliverBtn}

                onPress={() =>
                  markDelivered(order.id)
                }
              >

                <Text style={styles.deliverText}>
                  Mark As Delivered
                </Text>

              </TouchableOpacity>

            </View>

          );

        })}

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#FFF7ED"
  },

  loader:{
    flex:1,
    justifyContent:"center",
    alignItems:"center"
  },

  header:{
    height:120,
    backgroundColor:"#EA580C",
    justifyContent:"center",
    alignItems:"center",
    borderBottomLeftRadius:30,
    borderBottomRightRadius:30
  },

  backBtn:{
    position:"absolute",
    left:16,
    top:60,
    backgroundColor:"#fff",
    padding:8,
    borderRadius:20
  },

  headerTitle:{
    color:"#fff",
    fontSize:22,
    fontWeight:"900",
    marginTop:40
  },

  card:{
    backgroundColor:"#fff",
    margin:14,
    padding:16,
    borderRadius:24,
    elevation:4
  },

  topRow:{
    flexDirection:"row",
    justifyContent:"space-between"
  },

  orderId:{
    fontSize:22,
    fontWeight:"900"
  },

  type:{
    marginTop:4,
    color:"#64748B",
    fontWeight:"700"
  },

  statusBox:{
    backgroundColor:"#FED7AA",
    paddingHorizontal:14,
    paddingVertical:8,
    borderRadius:20
  },

  statusText:{
    color:"#C2410C",
    fontWeight:"900"
  },

  detailsBox:{
    backgroundColor:"#FFF7ED",
    padding:14,
    borderRadius:18,
    marginTop:16
  },

  detail:{
    fontSize:13,
    fontWeight:"700",
    marginBottom:8
  },

  sectionTitle:{
    fontSize:18,
    fontWeight:"900",
    marginTop:18,
    marginBottom:12
  },

grid:{
  flexDirection:"row",
  flexWrap:"wrap",
  justifyContent:"space-between"
},

gridCard:{
  width:"48%",
  backgroundColor:"#F8FAFC",
  padding:14,
  borderRadius:18,
  marginBottom:12
},

  itemName:{
    fontSize:15,
    fontWeight:"900"
  },

  itemCategory:{
    fontSize:12,
    color:"#64748B",
    marginTop:4
  },

  itemPrice:{
    fontSize:12,
    color:"#64748B",
    textAlign:"right"
  },

  itemTotal:{
    fontSize:16,
    fontWeight:"900",
    color:"#16A34A",
    marginTop:6,
    textAlign:"right"
  },

  totalBox:{
    backgroundColor:"#DBEAFE",
    padding:16,
    borderRadius:18,
    marginTop:16
  },

  totalText:{
    fontSize:16,
    fontWeight:"900",
    color:"#1D4ED8"
  },

  deliverBtn:{
    backgroundColor:"#16A34A",
    paddingVertical:16,
    borderRadius:20,
    alignItems:"center",
    marginTop:18
  },

  deliverText:{
    color:"#fff",
    fontSize:16,
    fontWeight:"900"
  }

});