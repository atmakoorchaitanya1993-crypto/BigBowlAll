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

export default function OrdersProcessing() {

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

  // 🔥 FETCH PENDING ORDERS
  async function fetchOrders() {

    try {

      setLoading(true);

      // 🔥 GET ONLY PENDING ITEMS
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
          "pending"
        );

      if (error) {

        console.log(error);
        return;

      }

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
            item => item.order_id
          )
        )];

      // 🔥 MAIN ORDERS
      const {
        data: ordersData
      } = await supabase

        .from("orders_users")

        .select("*")

        .in("id", orderIds);

      // 🔥 ITEM IDS
      const itemIds =
        orderItems.map(
          item => item.item_id
        );

      // 🔥 FETCH ITEMS
      const {
        data: itemsData
      } = await supabase

        .from("items")

        .select("*")

        .in("id", itemIds);

      // 🔥 GROUPED ORDERS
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

        // 🔥 PUSH ITEM
        grouped[orderId]
          .items
          .push({

            ...orderItem,

            itemDetails: item,

            itemTotal

          });

        // 🔥 GRAND TOTAL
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

  // 🔥 APPROVE ORDER
  async function approveOrder(
    orderId
  ) {

    try {

      // 🔥 UPDATE ALL VENDOR ITEMS
      await supabase

        .from("order_items")

        .update({
          status: "preparing"
        })

        .eq("order_id", orderId)

        .eq(
          "vendor_id",
          parseInt(vendor_id)
        );

      // 🔥 UPDATE MAIN ORDER
      await supabase

        .from("orders_users")

        .update({
          status: "preparing"
        })

        .eq("id", orderId);

      // 🔥 REMOVE FROM PAGE
      setOrders(prev =>
        prev.filter(
          order =>
            order.id !== orderId
        )
      );

      // 🔥 GO TO PREPARING PAGE
      router.push({
        pathname:
          "/preparingorders",
        params: {
          vendor_id
        }
      });

    } catch (err) {

      console.log(err);

    }

  }

  // 🔥 LOADER
  if (loading) {

    return (

      <SafeAreaView
        style={styles.loader}
      >

        <ActivityIndicator
          size="large"
          color="#2563EB"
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
              color="#2563EB"
            />

          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Pending Orders
          </Text>

        </View>

        {/* 🔥 EMPTY */}
        {orders.length === 0 && (

          <View style={styles.emptyBox}>

            <Ionicons
              name="cube-outline"
              size={80}
              color="#CBD5E1"
            />

            <Text style={styles.emptyText}>
              No Pending Orders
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

              <View style={styles.pendingBadge}>

                <Text style={styles.pendingText}>
                  Pending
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
              Vendor Items
            </Text>

            <View style={styles.grid}>

              {order.items.map(item => (

                <View
                  key={item.id}
                  style={styles.itemCard}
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

                  {/* 🔥 PRICE × PLATES */}
                  <Text style={styles.itemCalc}>
                    ₹{item.price}
                    {" "}×{" "}
                    {order.totalPlates}
                  </Text>

                  {/* 🔥 TOTAL */}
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

            {/* 🔥 APPROVE */}
            <TouchableOpacity

              style={styles.approveBtn}

              onPress={() =>
                approveOrder(order.id)
              }
            >

              <Ionicons
                name="checkmark-circle"
                size={20}
                color="#fff"
              />

              <Text style={styles.approveText}>
                Approve & Move To Preparing
              </Text>

            </TouchableOpacity>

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
          color="#2563EB"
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
    backgroundColor:"#F4F7FB"
  },

  loader:{
    flex:1,
    justifyContent:"center",
    alignItems:"center"
  },

  header:{
    height:120,
    backgroundColor:"#2563EB",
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

  pendingBadge:{
    backgroundColor:"#FEF3C7",
    paddingHorizontal:14,
    paddingVertical:8,
    borderRadius:30
  },

  pendingText:{
    color:"#B45309",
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
    backgroundColor:"#DBEAFE",
    padding:14,
    borderRadius:18,
    marginTop:16
  },

  plateText:{
    fontSize:15,
    fontWeight:"900",
    color:"#1D4ED8"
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

  itemCard:{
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

  itemCalc:{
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
  },

  approveBtn:{
    backgroundColor:"#16A34A",
    paddingVertical:16,
    borderRadius:20,
    marginTop:18,
    flexDirection:"row",
    justifyContent:"center",
    alignItems:"center"
  },

  approveText:{
    color:"#fff",
    fontSize:15,
    fontWeight:"900",
    marginLeft:8
  }

});