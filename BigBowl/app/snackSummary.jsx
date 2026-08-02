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

export default function SnackSummary(){

const router = useRouter();
const params = useLocalSearchParams();

// 🔥 SETTINGS (dynamic)
const [settings,setSettings] = useState({
  gst:5,
  platform_fee:20,
  delivery_fee:40
});
const isCustom = params.isCustom === "true";

const customPrice = Number(params.customPrice || 0);
const totalBoxes = Number(params.totalBoxes || 0);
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

// ✅ DATA
const vegBoxes = Number(params.vegBoxes ?? 0);
const nonVegBoxes = Number(params.nonVegBoxes ?? 0);

const vegPrice = Number(params.vegPackagePrice ?? 0);
const nonVegPrice = Number(params.nonVegPackagePrice ?? 0);

// ✅ CALCULATIONS
const vegAmount = vegBoxes * vegPrice;
const nonVegAmount = nonVegBoxes * nonVegPrice;

const subTotal = isCustom
? customPrice * totalBoxes
: vegAmount + nonVegAmount;
// 🔥 DYNAMIC VALUES
const delivery = Number(settings.delivery_fee || 0);
const gst = Math.round(subTotal * (settings.gst || 0) / 100);
const platformFee = Number(settings.platform_fee || 0);

const totalCost = subTotal + delivery + gst + platformFee;

return(

<SafeAreaView style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

{/* ORDER TYPE */}
<View style={styles.typeCard}>
<Text style={styles.typeTitle}>Order Type</Text>
<Text style={styles.typeValue}>🍟 Snacks Box</Text>
</View>

<Text style={styles.title}>Order Summary</Text>

<View style={styles.card}>

{/* ITEMS */}
{/* ITEMS */}

{isCustom ? (

<View style={styles.row}>
<Text style={styles.label}>
Custom Snack Box (₹{customPrice} × {totalBoxes})
</Text>
<Text style={styles.price}>
₹{customPrice * totalBoxes}
</Text>
</View>

) : (

<>
<View style={styles.row}>
<Text style={styles.label}>
Veg Snack Box (₹{vegPrice} × {vegBoxes})
</Text>
<Text style={styles.price}>₹{vegAmount}</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>
Non-Veg Snack Box (₹{nonVegPrice} × {nonVegBoxes})
</Text>
<Text style={styles.price}>₹{nonVegAmount}</Text>
</View>
</>

)}

<View style={styles.divider}/>

<Row label="Subtotal" value={`₹${subTotal}`} />
<Row label="Delivery Fee" value={`₹${delivery}`} />

{/* 🔥 DYNAMIC GST */}
<Row label={`GST (${settings.gst}%)`} value={`₹${gst}`} />

<Row label="Platform Fee" value={`₹${platformFee}`} />

<View style={styles.divider}/>

<Row label="Total Payment" value={`₹${totalCost}`} bold />

</View>

<TouchableOpacity
style={styles.button}
onPress={()=>
  router.push({

pathname:"/payment",

params:{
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
// 🔥 IMPORTANT
orderType:"snackbox",

amount: totalCost,

// 🔥 PACKAGE
vegPackageName:
params.vegPackageName,

nonVegPackageName:
params.nonVegPackageName,

vegPackagePrice:
params.vegPackagePrice,

nonVegPackagePrice:
params.nonVegPackagePrice,

// 🔥 BOXES
vegPlates:
vegBoxes,

nonVegPlates:
nonVegBoxes,

// 🔥 IMPORTANT
selectedItems:
params.selectedItems,

// 🔥 CATEGORY DATA
vegSelectedItems:
params.vegSelectedItems,

nonVegSelectedItems:
params.nonVegSelectedItems
}
})}
>

<Text style={styles.btnText}>
Proceed to Pay ₹{totalCost}
</Text>

</TouchableOpacity>

<View style={{height:40}}/>

</ScrollView>

</SafeAreaView>
);
}

// 🔥 ROW
function Row({label,value,bold}){
return(
<View style={styles.row}>
<Text style={{fontWeight:bold?"bold":"normal"}}>{label}</Text>
<Text style={{fontWeight:bold?"bold":"normal"}}>{value}</Text>
</View>
);
}

const styles = StyleSheet.create({
container:{flex:1,backgroundColor:"#F6F7FB",padding:16},
title:{fontSize:24,fontWeight:"bold",textAlign:"center",marginBottom:16},
typeCard:{backgroundColor:"#fff",padding:14,borderRadius:14,alignItems:"center",marginTop:60,marginBottom:10,elevation:3},
typeTitle:{fontSize:20,color:"#130606"},
typeValue:{fontSize:18,fontWeight:"bold",color:"#F59E0B"},
card:{backgroundColor:"#fff",padding:20,borderRadius:16,marginTop:10,elevation:3},
row:{flexDirection:"row",justifyContent:"space-between",marginVertical:8},
label:{flex:1,fontSize:14},
price:{fontSize:14,fontWeight:"600"},
divider:{height:1,backgroundColor:"#ddd",marginVertical:12},
button:{backgroundColor:"#F4C542",padding:16,borderRadius:25,alignItems:"center",marginTop:25},
btnText:{fontWeight:"bold",fontSize:16}
});