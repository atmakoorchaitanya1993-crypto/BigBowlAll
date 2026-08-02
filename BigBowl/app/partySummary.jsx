import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { supabase } from "../lib/supabase";

export default function PartySummary(){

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
const orderType = "partybox";

// 🔥 PACKAGE DATA
const vegPackageName =
params.vegPackageName || "";

const nonVegPackageName =
params.nonVegPackageName || "";
console.log("PARAMS:", params);

const vegPrice =
parseFloat(
params.vegPackagePrice ||
params.vegPrice ||
0
);

const nonVegPrice =
parseFloat(
params.nonVegPackagePrice ||
params.nonVegPrice ||
0
);

// 🔥 PLATES
const vegPlates =
Number(params.vegPlates || 0);

const nonVegPlates =
Number(params.nonVegPlates || 0);

// 🔥 TOTALS
// 🔥 PACKAGE TOTALS
const vegTotal =
vegPrice > 0
? vegPrice * vegPlates
: 0;

const nonVegTotal =
nonVegPrice > 0
? nonVegPrice * nonVegPlates
: 0;

// 🔥 SUBTOTAL
const subtotal =
vegTotal + nonVegTotal;

// 🔥 gst// 🔥 GST
const gstPercent =
Number(settings.gst || 0);

const gst =
Math.round(
(subtotal * gstPercent) / 100
);

// 🔥 FEES
const platformFee =
subtotal > 0
? Number(settings.platform_fee || 0)
: 0;

const deliveryFee =
subtotal > 0
? Number(settings.delivery_fee || 0)
: 0;

// 🔥 FINAL TOTAL
const total =
subtotal +
gst +
platformFee +
deliveryFee;

// 🔥 TOTAL PLATES
const totalPlates =
vegPlates + nonVegPlates;

// 🔥 VEG ITEMS
const vegItems = useMemo(()=>{

try{

const parsed =
JSON.parse(
params.vegSelectedItems || "{}"
);

return Object.values(parsed).flat();

}catch{
return [];
}

},[]);

// 🔥 NONVEG ITEMS
const nonVegItems = useMemo(()=>{

try{

const parsed =
JSON.parse(
params.nonVegSelectedItems || "{}"
);

return Object.values(parsed).flat();

}catch{
return [];
}

},[]);

return(

<SafeAreaView style={styles.container}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{
padding:14,
paddingBottom:30
}}
>

{/* 🔥 TYPE */}
<View style={styles.typeCard}>

<Text style={styles.typeTitle}>
🎉 Party Box
</Text>

<Text style={styles.typeSub}>
Customized Party Catering
</Text>

</View>

{/* 🔥 TITLE */}
<Text style={styles.title}>
Order Summary
</Text>

{/* 🔥 MEAL DETAILS */}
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

<View style={styles.divider} />

<Row
label="Total Plates"
value={totalPlates}
bold
/>

</View>

{/* 🔥 BILL */}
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
label="Grand Total"
value={`₹${total}`}
bold
/>

</View>

{/* 🔥 PAY */}
<TouchableOpacity
activeOpacity={0.9}
style={styles.payBtn}
onPress={()=>{

router.push({

pathname:"/payment",

params:{
vegPackagePrice:
params.vegPackagePrice,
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
nonVegPackagePrice:
params.nonVegPackagePrice,
// 🔥 IMPORTANT
orderType:"partybox",

amount: total,

// 🔥 PACKAGE
vegPackageName,
nonVegPackageName,

vegPackageId:
params.vegPackageId,

nonVegPackageId:
params.nonVegPackageId,

// 🔥 PLATES
vegPlates,
nonVegPlates,

// 🔥 IMPORTANT
selectedItems:
params.selectedItems,

// 🔥 CATEGORY WISE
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
fontWeight:bold?"900":"700",
fontSize:13,
color:"#111"
}}>
{label}
</Text>

<Text style={{
fontWeight:bold?"900":"700",
fontSize:13,
color:"#111"
}}>
{value}
</Text>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F5F7FB"
},

title:{
fontSize:22,
fontWeight:"900",
textAlign:"center",
marginBottom:14,
color:"#111"
},

typeCard:{
backgroundColor:"#fff",
padding:14,
borderRadius:18,
alignItems:"center",
marginBottom:14,
marginTop:35,
elevation:3
},

typeTitle:{
fontSize:18,
fontWeight:"900",
color:"#C62828"
},

typeSub:{
fontSize:12,
color:"#666",
marginTop:3
},

card:{
backgroundColor:"#fff",
padding:14,
borderRadius:18,
marginBottom:14,
elevation:3
},

sectionTitle:{
fontSize:15,
fontWeight:"900",
marginBottom:10,
color:"#333"
},

packageHeader:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
marginBottom:10
},

vegTitle:{
fontSize:15,
fontWeight:"900",
color:"#15803D",
flex:1
},

nonVegTitle:{
fontSize:15,
fontWeight:"900",
color:"#DC2626",
flex:1
},

plateBadge:{
fontSize:11,
fontWeight:"800",
color:"#555"
},

itemsWrap:{
flexDirection:"row",
flexWrap:"wrap"
},

itemChip:{
backgroundColor:"#F3F4F6",
paddingHorizontal:9,
paddingVertical:6,
borderRadius:10,
marginRight:6,
marginBottom:6
},

itemText:{
fontSize:11,
fontWeight:"700",
color:"#111827"
},

emptyText:{
fontSize:12,
color:"#999"
},

row:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:5
},

divider:{
height:1,
backgroundColor:"#E5E7EB",
marginVertical:8
},

payBtn:{
backgroundColor:"#C62828",
paddingVertical:15,
borderRadius:16,
alignItems:"center",
marginTop:5
},

payText:{
color:"#fff",
fontSize:15,
fontWeight:"900"
}

});