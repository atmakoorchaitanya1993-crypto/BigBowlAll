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

export default function DeliveredOrders() {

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

  // 🔥 FETCH DELIVERED ORDERS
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
          "delivered"
        );

      console.log(
        "DELIVERED ITEMS:",
        orderItems
      );

      console.log(
        "DELIVERED ERROR:",
        error
      );

      if (
        !orderItems ||
        orderItems.length === 0
      ) {

        setOrders([]);
        return;

      }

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

        // 🔥 TOTAL PLATES
        const totalPlates =
          Number(order.veg_plates || 0)
          +
          Number(order.nonveg_plates || 0);

        // 🔥 ITEM TOTAL
        const itemTotal =
          Number(orderItem.price || 0)
          *
          totalPlates;

        // 🔥 CREATE GROUP
        if (!grouped[orderId]) {

          grouped[orderId] = {

            ...order,

            items: [],

            totalAmount: 0,

            totalPlates

          };

        }

        // 🔥 PUSH ITEMS
        grouped[orderId]
          .items
          .push({

            ...orderItem,

            itemDetails: item,

            itemTotal

          });

        grouped[orderId]
          .totalAmount += itemTotal;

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

  // 🔥 LOADING
  if (loading) {

    return (

      <SafeAreaView
        style={styles.loader}
      >

        <ActivityIndicator
          size="large"
          color="#16A34A"
        />

      </SafeAreaView>

    );

  }

  return (

    <SafeAreaView
      style={styles.container}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
      >

        {/* 🔥 HEADER */}
        <View style={styles.header}>

          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >

            <Ionicons
              name="chevron-back"
              size={22}
              color="#16A34A"
            />

          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Delivered Orders
          </Text>

        </View>

        {/* 🔥 EMPTY */}
        {orders.length === 0 && (

          <View style={styles.emptyBox}>

            <Ionicons
              name="checkmark-done-circle-outline"
              size={80}
              color="#CBD5E1"
            />

            <Text style={styles.emptyText}>
              No Delivered Orders
            </Text>

          </View>

        )}

        {/* 🔥 ORDERS */}
        {orders.map(order => (

          <View
            key={order.id}
            style={styles.orderCard}
          >

            {/* 🔥 TOP */}
            <View style={styles.topRow}>

              <View>

                <Text style={styles.orderId}>
                  Order #{order.id}
                </Text>

                <Text style={styles.orderType}>
                  {order.order_type}
                </Text>

              </View>

              <View style={styles.deliveredBadge}>

                <Text style={styles.deliveredText}>
                  Delivered
                </Text>

              </View>

            </View>

            {/* 🔥 EVENT DETAILS */}
            <View style={styles.detailsCard}>

              <DetailRow
                icon="calendar-outline"
                label="Event Date"
                value={order.event_date}
              />

              <DetailRow
                icon="time-outline"
                label="Event Time"
                value={order.event_time}
              />

              <DetailRow
                icon="wine-outline"
                label="Occasion"
                value={order.event_type}
              />

              <DetailRow
                icon="restaurant-outline"
                label="Meal Type"
                value={order.meal_type}
              />

              <DetailRow
                icon="location-outline"
                label="Delivery Address"
                value={`
                  ${order.delivery_address || ""}
                  ${order.city || ""}
                  ${order.state || ""}
                `}
              />

            </View>

            {/* 🔥 PLATES */}
            <View style={styles.plateCard}>

              <Text style={styles.plateText}>
                🍽 Total Plates :
                {" "}
                {order.totalPlates}
              </Text>

            </View>

            {/* 🔥 ITEMS */}
            <Text style={styles.sectionTitle}>
              Delivered Items
            </Text>

            <View style={styles.grid}>

              {order.items.map(item => (

                <View
                  key={item.id}
                  style={styles.gridCard}
                >

                  <Text style={styles.itemName}>
                    {
                      item.itemDetails.name
                    }
                  </Text>

                  <Text style={styles.itemCategory}>
                    {
                      item.itemDetails.category
                    }
                  </Text>

                  <Text style={styles.itemPrice}>
                    ₹{item.price}
                    {" × "}
                    {order.totalPlates}
                  </Text>

                  <Text style={styles.itemTotal}>
                    ₹{item.itemTotal}
                  </Text>

                </View>

              ))}

            </View>

            {/* 🔥 TOTAL */}
            <View style={styles.totalCard}>

              <Text style={styles.totalText}>
                Vendor Total :
                ₹{order.totalAmount}
              </Text>

            </View>

          </View>

        ))}

      </ScrollView>

    </SafeAreaView>

  );

}

// 🔥 DETAIL ROW
function DetailRow({
  icon,
  label,
  value
}) {

  return (

    <View style={styles.detailRow}>

      <View style={styles.detailLeft}>

        <Ionicons
          name={icon}
          size={16}
          color="#16A34A"
        />

        <Text style={styles.detailLabel}>
          {label}
        </Text>

      </View>

      <Text style={styles.detailValue}>
        {value || "-"}
      </Text>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#F0FDF4"
  },

  loader:{
    flex:1,
    justifyContent:"center",
    alignItems:"center"
  },

  header:{
    height:120,
    backgroundColor:"#16A34A",
    justifyContent:"center",
    alignItems:"center",
    borderBottomLeftRadius:30,
    borderBottomRightRadius:30,
    marginBottom:14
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

  emptyBox:{
    marginTop:120,
    alignItems:"center"
  },

  emptyText:{
    marginTop:10,
    fontSize:16,
    fontWeight:"700",
    color:"#64748B"
  },

  orderCard:{
    backgroundColor:"#fff",
    marginHorizontal:14,
    marginBottom:18,
    borderRadius:26,
    padding:18,
    elevation:4
  },

  topRow:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center"
  },

  orderId:{
    fontSize:22,
    fontWeight:"900",
    color:"#111827"
  },

  orderType:{
    fontSize:13,
    color:"#64748B",
    marginTop:4
  },

  deliveredBadge:{
    backgroundColor:"#DCFCE7",
    paddingHorizontal:14,
    paddingVertical:8,
    borderRadius:30
  },

  deliveredText:{
    color:"#166534",
    fontSize:12,
    fontWeight:"900"
  },

  detailsCard:{
    backgroundColor:"#F8FAFC",
    borderRadius:18,
    padding:14,
    marginTop:16
  },

  detailRow:{
    flexDirection:"row",
    justifyContent:"space-between",
    marginBottom:10
  },

  detailLeft:{
    flexDirection:"row",
    alignItems:"center",
    flex:1
  },

  detailLabel:{
    fontSize:12,
    fontWeight:"700",
    marginLeft:6,
    color:"#334155"
  },

  detailValue:{
    flex:1,
    textAlign:"right",
    fontSize:12,
    fontWeight:"700",
    color:"#111827"
  },

  plateCard:{
    backgroundColor:"#DCFCE7",
    padding:14,
    borderRadius:18,
    marginTop:16
  },

  plateText:{
    fontSize:15,
    fontWeight:"900",
    color:"#166534"
  },

  sectionTitle:{
    fontSize:18,
    fontWeight:"900",
    marginTop:18,
    marginBottom:14,
    color:"#111827"
  },

  grid:{
    flexDirection:"row",
    flexWrap:"wrap",
    justifyContent:"space-between"
  },

  gridCard:{
    width:"48%",
    backgroundColor:"#F8FAFC",
    borderRadius:18,
    padding:14,
    marginBottom:12
  },

  itemName:{
    fontSize:14,
    fontWeight:"900",
    color:"#111827"
  },

  itemCategory:{
    fontSize:11,
    color:"#64748B",
    marginTop:5
  },

  itemPrice:{
    fontSize:12,
    color:"#64748B",
    marginTop:10
  },

  itemTotal:{
    fontSize:16,
    fontWeight:"900",
    color:"#16A34A",
    marginTop:4
  },

  totalCard:{
    backgroundColor:"#DCFCE7",
    padding:16,
    borderRadius:18,
    marginTop:12
  },

  totalText:{
    fontSize:17,
    fontWeight:"900",
    color:"#166534"
  }

});