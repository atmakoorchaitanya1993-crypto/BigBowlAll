import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import { supabase } from "../lib/supabase";

export default function VendorEarnings(){

  const [vendorId,setVendorId] =
    useState(null);

  const [orders,setOrders] =
    useState([]);

  const [filter,setFilter] =
    useState("all");

  const [total,setTotal] =
    useState(0);

  const [today,setToday] =
    useState(0);

  const [week,setWeek] =
    useState(0);

  const [month,setMonth] =
    useState(0);

  const [credited,setCredited] =
    useState(0);

  const [pendingCredit,setPendingCredit] =
    useState(0);

  useEffect(()=>{

    getUser();

  },[]);

  // 🔥 GET USER
  async function getUser(){

    const user =
      await AsyncStorage.getItem(
        "user"
      );

    if(user){

      const parsed =
        JSON.parse(user);

      setVendorId(
        Number(parsed?.id)
      );

    }

  }

  useEffect(()=>{

    if(vendorId){

      fetchEarnings();

    }

  },[vendorId]);

  // 🔥 FETCH
  async function fetchEarnings(){

    try{

      // 🔥 DELIVERED ITEMS
      const {
        data: deliveredItems
      } = await supabase

        .from("order_items")

        .select("*")

        .eq(
          "vendor_id",
          vendorId
        )

        .eq(
          "status",
          "delivered"
        );

      if(
        !deliveredItems ||
        deliveredItems.length === 0
      ){

        setOrders([]);
        return;

      }

      // 🔥 ORDER IDS
      const orderIds =
        [
          ...new Set(
            deliveredItems.map(
              i => i.order_id
            )
          )
        ];

      // 🔥 ORDERS
      const {
        data: ordersData
      } = await supabase

        .from("orders_users")

        .select("*")

        .in(
          "id",
          orderIds
        );

      if(
        !ordersData ||
        ordersData.length === 0
      ){

        setOrders([]);
        return;

      }

      let totalAmt = 0;
      let todayAmt = 0;
      let weekAmt = 0;
      let monthAmt = 0;
      let creditedAmt = 0;

      const now =
        new Date();

      const grouped = [];

      ordersData.forEach(order=>{

        const orderItems =
          deliveredItems.filter(
            i => i.order_id === order.id
          );

        const totalPlates =
          Number(order.veg_plates || 0)
          +
          Number(order.nonveg_plates || 0);

        let orderTotal = 0;

        orderItems.forEach(item=>{

          orderTotal +=
            Number(item.price || 0)
            *
            totalPlates;

        });

        totalAmt += orderTotal;

        const created =
          new Date(
            order.created_at
          );

        const diffDays =
          (now - created)
          /
          (1000*60*60*24);

        if(diffDays < 1)
          todayAmt += orderTotal;

        if(diffDays < 7)
          weekAmt += orderTotal;

        if(diffDays < 30)
          monthAmt += orderTotal;

        if(
          order.payment_release
          === "credited"
        ){

          creditedAmt += orderTotal;

        }

        grouped.push({

          ...order,

          totalAmount:
            Math.round(orderTotal),

          totalPlates,

          days:
            Math.floor(diffDays)

        });

      });

      setOrders(grouped);

      setTotal(
        Math.round(totalAmt)
      );

      setToday(
        Math.round(todayAmt)
      );

      setWeek(
        Math.round(weekAmt)
      );

      setMonth(
        Math.round(monthAmt)
      );

      setCredited(
        Math.round(creditedAmt)
      );

      setPendingCredit(
        Math.round(
          totalAmt - creditedAmt
        )
      );

    }catch(err){

      console.log(err);

    }

  }

  // 🔥 FILTER
  const filteredOrders =
    orders.filter(order=>{

      if(filter === "today"){

        return order.days < 1;

      }

      if(filter === "week"){

        return order.days < 7;

      }

      if(filter === "month"){

        return order.days < 30;

      }

      return true;

    });

  return(

    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* 🔥 HEADER */}
      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Earnings Dashboard
        </Text>

        <Text style={styles.headerSub}>
          Vendor Revenue Overview
        </Text>

      </View>

      {/* 🔥 CARDS */}
      <View style={styles.grid}>

        <Card
          title="Total"
          value={`₹${total}`}
          bg="#DBEAFE"
          icon="cash-outline"
          color="#1D4ED8"
        />

        <Card
          title="Today"
          value={`₹${today}`}
          bg="#DCFCE7"
          icon="today-outline"
          color="#15803D"
        />

        <Card
          title="Week"
          value={`₹${week}`}
          bg="#FEF3C7"
          icon="calendar-outline"
          color="#B45309"
        />

        <Card
          title="Month"
          value={`₹${month}`}
          bg="#F3E8FF"
          icon="stats-chart-outline"
          color="#7E22CE"
        />

        <Card
          title="Credited"
          value={`₹${credited}`}
          bg="#D1FAE5"
          icon="checkmark-circle-outline"
          color="#047857"
        />

        <Card
          title="Pending"
          value={`₹${pendingCredit}`}
          bg="#FEE2E2"
          icon="alert-circle-outline"
          color="#B91C1C"
        />

      </View>

      {/* 🔥 FILTERS */}
      <View style={styles.filterRow}>

        <FilterBtn
          title="Today"
          active={filter === "today"}
          onPress={() =>
            setFilter("today")
          }
        />

        <FilterBtn
          title="Week"
          active={filter === "week"}
          onPress={() =>
            setFilter("week")
          }
        />

        <FilterBtn
          title="Month"
          active={filter === "month"}
          onPress={() =>
            setFilter("month")
          }
        />

        <FilterBtn
          title="All"
          active={filter === "all"}
          onPress={() =>
            setFilter("all")
          }
        />

      </View>

      {/* 🔥 TITLE */}
      <View style={styles.titleRow}>

        <Text style={styles.sectionTitle}>
          Delivered Orders
        </Text>

        <Text style={styles.totalOrders}>
          {filteredOrders.length} Orders
        </Text>

      </View>

      {/* 🔥 CLEAN LIST */}
      {filteredOrders.map(order=>(

        <View
          key={order.id}
          style={styles.orderCard}
        >

          {/* LEFT */}
          <View style={{flex:1}}>

            <Text style={styles.orderId}>
              Order #{order.id}
            </Text>

            <Text style={styles.orderDate}>
              {order.event_date || "Delivered"}
            </Text>

            <Text style={styles.plates}>
              🍽 {order.totalPlates} Plates
            </Text>

          </View>

          {/* RIGHT */}
          <View
            style={
              order.payment_release
              === "credited"

              ?

              styles.creditBox

              :

              styles.pendingBox
            }
          >

            <Text
              style={
                order.payment_release
                === "credited"

                ?

                styles.creditAmount

                :

                styles.pendingAmount
              }
            >

              ₹{order.totalAmount}

            </Text>

            <Text
              style={
                order.payment_release
                === "credited"

                ?

                styles.creditSmall

                :

                styles.pendingSmall
              }
            >

              {
                order.payment_release
                === "credited"

                ?

                "Credited"

                :

                "Pending"
              }

            </Text>

          </View>

        </View>

      ))}

    </ScrollView>

  );

}

// 🔥 CARD
function Card({
  title,
  value,
  bg,
  icon,
  color
}){

  return(

    <View
      style={[
        styles.card,
        {backgroundColor:bg}
      ]}
    >

      <Ionicons
        name={icon}
        size={18}
        color={color}
      />

      <Text
        style={[
          styles.cardValue,
          {color}
        ]}
      >

        {value}

      </Text>

      <Text style={styles.cardTitle}>
        {title}
      </Text>

    </View>

  );

}

// 🔥 FILTER BUTTON
function FilterBtn({
  title,
  active,
  onPress
}){

  return(

    <TouchableOpacity

      onPress={onPress}

      style={
        active
        ?
        styles.activeFilter
        :
        styles.filterBtn
      }
    >

      <Text
        style={
          active
          ?
          styles.activeFilterText
          :
          styles.filterText
        }
      >

        {title}

      </Text>

    </TouchableOpacity>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#F4F7FB"
  },

  header:{
    backgroundColor:"#880909a5",
    paddingTop:70,
    paddingBottom:26,
    paddingHorizontal:20,
    borderBottomLeftRadius:30,
    borderBottomRightRadius:30
  },

  headerTitle:{
    fontSize:26,
    fontWeight:"900",
    color:"#fff"
  },

  headerSub:{
    fontSize:13,
    color:"#DBEAFE",
    marginTop:4,
    fontWeight:"700"
  },

  grid:{
    flexDirection:"row",
    flexWrap:"wrap",
    justifyContent:"space-between",
    padding:14
  },

  card:{
    width:"48%",
    borderRadius:16,
    paddingVertical:10,
    paddingHorizontal:12,
    marginBottom:10,
    elevation:2
  },

  cardValue:{
    fontSize:16,
    fontWeight:"900",
    marginTop:6
  },

  cardTitle:{
    fontSize:10,
    fontWeight:"900",
    color:"#374151",
    marginTop:2
  },

  filterRow:{
    flexDirection:"row",
    justifyContent:"space-around",
    paddingHorizontal:12,
    marginBottom:14
  },

  filterBtn:{
    backgroundColor:"#E5E7EB",
    paddingHorizontal:14,
    paddingVertical:8,
    borderRadius:18
  },

  activeFilter:{
    backgroundColor:"#2563EB",
    paddingHorizontal:14,
    paddingVertical:8,
    borderRadius:18
  },

  filterText:{
    fontSize:11,
    fontWeight:"900",
    color:"#374151"
  },

  activeFilterText:{
    fontSize:11,
    fontWeight:"900",
    color:"#fff"
  },

  titleRow:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",
    paddingHorizontal:16,
    marginBottom:12
  },

  sectionTitle:{
    fontSize:18,
    fontWeight:"900",
    color:"#111827"
  },

  totalOrders:{
    fontSize:12,
    fontWeight:"900",
    color:"#64748B"
  },

  orderCard:{
    backgroundColor:"#fff",
    marginHorizontal:16,
    marginBottom:12,
    borderRadius:22,
    padding:16,
    elevation:3,
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center"
  },

  orderId:{
    fontSize:15,
    fontWeight:"900",
    color:"#111827"
  },

  orderDate:{
    fontSize:11,
    color:"#6B7280",
    marginTop:4,
    fontWeight:"700"
  },

  plates:{
    fontSize:11,
    color:"#374151",
    marginTop:5,
    fontWeight:"900"
  },

  creditBox:{
    backgroundColor:"#DCFCE7",
    paddingHorizontal:14,
    paddingVertical:10,
    borderRadius:18,
    alignItems:"center"
  },

  pendingBox:{
    backgroundColor:"#FEE2E2",
    paddingHorizontal:14,
    paddingVertical:10,
    borderRadius:18,
    alignItems:"center"
  },

  creditAmount:{
    fontSize:16,
    fontWeight:"900",
    color:"#166534"
  },

  pendingAmount:{
    fontSize:16,
    fontWeight:"900",
    color:"#B91C1C"
  },

  creditSmall:{
    fontSize:10,
    fontWeight:"900",
    color:"#166534",
    marginTop:3
  },

  pendingSmall:{
    fontSize:10,
    fontWeight:"900",
    color:"#B91C1C",
    marginTop:3
  }

});