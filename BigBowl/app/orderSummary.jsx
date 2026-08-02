import { useLocalSearchParams, useRouter } from "expo-router";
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

export default function OrderSummary(){

  const router = useRouter();
  const params = useLocalSearchParams();

  // 🔥 SETTINGS
  const [settings,setSettings] = useState({
    gst:5,
    platform_fee:20,
    delivery_fee:40
  });

  useEffect(()=>{
    loadSettings();
  },[]);

  async function loadSettings(){

    const { data } = await supabase
    .from("app_settings")
    .select("*")
    .limit(1)
    .single();

    if(data){
      setSettings(data);
    }
  }

  // 🔥 ORDER TYPE
  const orderType = "catering";

  // 🔥 DATA
  const vegPrice =
  Number(params.vegPackagePrice || 0);

  const nonVegPrice =
  Number(params.nonVegPackagePrice || 0);

  const vegPackageName =
  params.vegPackageName || "";

  const nonVegPackageName =
  params.nonVegPackageName || "";

  const vegPlates =
  Number(params.vegPlates || 0);

  const nonVegPlates =
  Number(params.nonVegPlates || 0);

  // 🔥 TOTALS
  const vegTotal =
  vegPrice * vegPlates;

  const nonVegTotal =
  nonVegPrice * nonVegPlates;

  const subtotal =
  vegTotal + nonVegTotal;

  // 🔥 GST
  const gst =
  Math.round(
    subtotal *
    (settings.gst || 0) / 100
  );

  const platformFee =
  Number(settings.platform_fee || 0);

  const deliveryFee =
  Number(settings.delivery_fee || 0);

  const total =
  subtotal +
  gst +
  platformFee +
  deliveryFee;

  const totalPlates =
  vegPlates + nonVegPlates;

  return(

    <SafeAreaView style={styles.container}>

      <ScrollView
        contentContainerStyle={{
          padding:16,
          paddingBottom:40
        }}
      >

        {/* 🔥 TYPE */}
        <View style={styles.typeCard}>

          <Text style={styles.typeTitle}>
            Order Type
          </Text>

          <Text style={styles.typeValue}>
            🍽 Catering
          </Text>

        </View>

        <Text style={styles.title}>
          Order Summary
        </Text>

        {/* 🔥 DETAILS */}
        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Meal Details
          </Text>

          <Row
            label="Veg Plates"
            value={vegPlates}
          />

          <Row
            label="Non-Veg Plates"
            value={nonVegPlates}
          />

          <Row
            label="Total Plates"
            value={totalPlates}
            bold
          />

        </View>

       
        {/* 🔥 PRICE */}
        <View style={styles.card}>

          <Text style={styles.sectionTitle}>
            Price Breakdown
          </Text>

          <Row
            label="Veg Total"
            value={`₹${vegTotal}`}
          />

          <Row
            label="Non-Veg Total"
            value={`₹${nonVegTotal}`}
          />

          <Row
            label="Subtotal"
            value={`₹${subtotal}`}
          />

          <Row
            label={`GST (${settings.gst}%)`}
            value={`₹${gst}`}
          />

          <Row
            label="Platform Fee"
            value={`₹${platformFee}`}
          />

          <Row
            label="Delivery Fee"
            value={`₹${deliveryFee}`}
          />

          <View style={styles.divider} />

          <Row
            label="Total to Pay"
            value={`₹${total}`}
            bold
          />

        </View>

        {/* 🔥 PAY BUTTON */}
        <TouchableOpacity
          style={styles.payBtn}
          activeOpacity={0.9}
          onPress={() => {

            router.push({

              pathname: "/payment",

              params: {

                // 🔥 KEEP OLD PARAMS
                ...params,

                amount: total,

                // 🔥 ORDER TYPE
                orderType: orderType,

                // 🔥 EVENT DETAILS
                eventDate:
                params.eventDate,

                eventTime:
                params.eventTime,

                eventType:
                params.eventType,

                mealType:
                params.mealType,

                deliveryAddress:
                params.deliveryAddress,

                city:
                params.city,

                state:
                params.state,

                // 🔥 PLATES
                vegPlates,
                nonVegPlates,

                // 🔥 PACKAGE
                vegPackageName,
                nonVegPackageName,

                vegPackagePrice:
                params.vegPackagePrice,

                nonVegPackagePrice:
                params.nonVegPackagePrice,

                // 🔥 TOTALS
                vegTotal,
                nonVegTotal,

                gst,
                deliveryFee,

                // 🔥 ITEMS
                selectedItems:
                params.selectedItems || "[]",

                vegSelectedItems:
                params.vegSelectedItems,

                nonVegSelectedItems:
                params.nonVegSelectedItems
              }
            });

          }}
        >

          <Text style={styles.payText}>
            Proceed to Pay ₹{total}
          </Text>

        </TouchableOpacity>

      </ScrollView>

    </SafeAreaView>

  );
}

// 🔥 ROW
function Row({label,value,bold}){

  return(

    <View style={styles.row}>

      <Text style={{
        fontWeight:bold ? "bold" : "normal"
      }}>
        {label}
      </Text>

      <Text style={{
        fontWeight:bold ? "bold" : "normal"
      }}>
        {value}
      </Text>

    </View>

  );
}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#F6F7FB"
  },

  title:{
    fontSize:24,
    fontWeight:"bold",
    textAlign:"center",
    marginBottom:20,
    marginTop:10,
    color:"#111"
  },

  typeCard:{
    backgroundColor:"#fff",
    padding:14,
    borderRadius:14,
    alignItems:"center",
    marginTop:60,
    marginBottom:12,
    elevation:3
  },

  typeTitle:{
    fontSize:20,
    color:"#070101"
  },

  typeValue:{
    fontSize:18,
    fontWeight:"bold",
    color:"#16a34a",
    marginTop:4
  },

  card:{
    backgroundColor:"#fff",
    padding:18,
    borderRadius:16,
    marginBottom:16,
    elevation:4
  },

  sectionTitle:{
    fontSize:16,
    fontWeight:"bold",
    marginBottom:12,
    color:"#333"
  },

  row:{
    flexDirection:"row",
    justifyContent:"space-between",
    marginVertical:6
  },

  divider:{
    borderTopWidth:1,
    borderColor:"#eee",
    marginVertical:10
  },

  payBtn:{
    backgroundColor:"#16a34a",
    padding:16,
    borderRadius:14,
    alignItems:"center",
    marginTop:10
  },

  payText:{
    color:"#fff",
    fontSize:16,
    fontWeight:"bold"
  }

});