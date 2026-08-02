import { useLocalSearchParams, useRouter } from "expo-router";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Payment() {

  const router = useRouter();
  const params = useLocalSearchParams();

  const amount = Number(params.amount || 0);
console.log("EVENT DATE:", params.eventDate);
console.log("EVENT TIME:", params.eventTime);
console.log("EVENT TYPE:", params.eventType);
console.log("MEAL TYPE:", params.mealType);
console.log("ADDRESS:", params.deliveryAddress);
console.log("CITY:", params.city);
console.log("STATE:", params.state);
  async function handlePayment(){

  try{

    // 🔥 PRICES
    const vegPrice =
    parseFloat(
      params.vegPackagePrice || 0
    );

    const nonVegPrice =
    parseFloat(
      params.nonVegPackagePrice || 0
    );

    // 🔥 PLATES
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

    // 🔥 GST 5%
    const gst =
    Math.round(subtotal * 0.05);

    // 🔥 DELIVERY
    const deliveryFee =
    subtotal > 0 ? 40 : 0;

    // 🔥 GRAND TOTAL
    const grandTotal =
    subtotal +
    gst +
    deliveryFee;

    console.log("VEG TOTAL:", vegTotal);
    console.log("NONVEG TOTAL:", nonVegTotal);
    console.log("GST:", gst);
    console.log("DELIVERY:", deliveryFee);

    // 🔥 CREATE ORDER
    const { data: order, error } =
    await supabase
    .from("orders_users")
   .insert({

user_phone:
params.phone || "9999999999",

order_type:
params.orderType || "catering",

veg_package:
params.vegPackageName || "",

nonveg_package:
params.nonVegPackageName || "",

veg_plates:
vegPlates,

nonveg_plates:
nonVegPlates,

veg_total:
vegTotal,

nonveg_total:
nonVegTotal,

gst:
gst,

delivery_charge:
deliveryFee,

grand_total:
grandTotal,

// 🔥 NEW
event_date:
params.eventDate
? params.eventDate
: null,

event_time:
params.eventTime
? params.eventTime
: null,

event_type:
params.eventType || null,

meal_type:
params.mealType || null,

delivery_address:
params.deliveryAddress || null,

city:
params.city || null,

state:
params.state || null,

payment_status:"paid",

payment_method:"online",

transaction_id:
"TXN_" + Date.now(),

status:"InProgress"
})
 .select()
    .single();

    if(error){

      console.log(error);
      return;
    }

    const orderId = order.id;

    console.log("ORDER CREATED:", orderId);

    // 🔥 ITEM IDS
    let itemIds = [];

    try{

      itemIds = JSON.parse(
        params.selectedItems || "[]"
      );

      console.log("ITEM IDS:", itemIds);

    }catch(e){

      console.log("JSON ERROR:", e);
    }

    // 🔥 NO ITEMS
    if(!itemIds.length){

      console.log("⚠️ NO ITEMS FOUND");

    } else {

      // 🔥 FETCH ITEMS
      const { data: itemsData } =
      await supabase
      .from("items")
      .select(`
        id,
        vendor_id,
        price
      `)
      .in("id", itemIds);

      console.log(
        "ITEM DETAILS:",
        itemsData
      );

      if(itemsData?.length){

        // 🔥 ORDER ITEMS
        const orderItems =
        itemsData.map(item => ({

          order_id:
          orderId,

          item_id:
          item.id,

          vendor_id:
          item.vendor_id || 1,

          quantity:1,

          price:
          item.price || 0
        }));

        // 🔥 INSERT
        const { error: itemError } =
        await supabase
        .from("order_items")
        .insert(orderItems);

        if(itemError){

          console.log(
            "ITEM INSERT ERROR:",
            itemError
          );

        } else {

          console.log(
            "✅ ITEMS INSERTED"
          );
        }
      }
    }

    // 🔥 SUCCESS
    router.replace("/success");

  }catch(err){

    console.log(err);
  }

}

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Full Payment</Text>

      <Text style={styles.amount}>₹{amount}</Text>

      <TouchableOpacity
        style={styles.payBtn}
        onPress={handlePayment}
      >
        <Text style={styles.payText}>Pay Now</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F2E6",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  amount: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 40,
  },
  payBtn: {
    backgroundColor: "#F4C542",
    padding: 16,
    borderRadius: 30,
    width: 250,
    alignItems: "center",
  },
  payText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});