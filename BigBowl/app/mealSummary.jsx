import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function MealSummary(){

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

// 🔥 TYPE
const orderType = "mealbox";

// 🔥 SAFE CUSTOM FLAG
const isCustom =
  params.isCustom === true ||
  params.isCustom === "true";

// 🔥 DATA
const vegPlates = Number(params.vegPlates ?? 0);
const nonVegPlates = Number(params.nonVegPlates ?? 0);

// 🔥 PRICES
const vegPrice = Number(params.vegPackagePrice ?? 0);
const nonVegPrice = Number(params.nonVegPackagePrice ?? 0);

// 🔥 CUSTOM DATA
const customPrice = Number(params.customPrice || 0);
const totalBoxes = Number(
  params.totalBoxes ?? (vegPlates + nonVegPlates)
);

// 🔥 CALCULATIONS
const vegAmount = vegPlates * vegPrice;
const nonVegAmount = nonVegPlates * nonVegPrice;

const customAmount = customPrice * totalBoxes;

const subTotal = isCustom
? customAmount
: vegAmount + nonVegAmount;

// 🔥 DYNAMIC SETTINGS
const delivery = Number(settings.delivery_fee || 0);
const gst = Math.round(subTotal * (settings.gst || 0) / 100);
const platformFee = Number(settings.platform_fee || 0);

const totalPayment = subTotal + delivery + gst + platformFee;

return(

<SafeAreaView style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

{/* ORDER TYPE */}
<View style={styles.typeCard}>
<Text style={styles.typeTitle}>Order Type</Text>
<Text style={styles.typeValue}>🍱 Meal Box</Text>
</View>

<Text style={styles.title}>Order Summary</Text>

<View style={styles.card}>

{/* 🔥 ITEMS */}

{isCustom ? (

<View style={styles.row}>
<Text style={styles.label}>
Custom Meal (₹{customPrice} × {totalBoxes})
</Text>
<Text style={styles.price}>
₹{customAmount}
</Text>
</View>

) : (

<>
<View style={styles.row}>
<Text style={styles.label}>
Veg Meal (₹{vegPrice} × {vegPlates})
</Text>
<Text style={styles.price}>
₹{vegAmount}
</Text>
</View>

<View style={styles.row}>
<Text style={styles.label}>
Non-Veg Meal (₹{nonVegPrice} × {nonVegPlates})
</Text>
<Text style={styles.price}>
₹{nonVegAmount}
</Text>
</View>
</>

)}

<View style={styles.divider}/>

<Row label="Subtotal" value={`₹${subTotal}`} />
<Row label="Delivery Fee" value={`₹${delivery}`} />
<Row label={`GST (${settings.gst}%)`} value={`₹${gst}`} />
<Row label="Platform Fee" value={`₹${platformFee}`} />

<View style={styles.divider}/>

<Row label="Total Payment" value={`₹${totalPayment}`} bold />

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
orderType:"mealbox",

amount: totalPayment,

// 🔥 PACKAGE
vegPackageName:
params.vegPackageName,

nonVegPackageName:
params.nonVegPackageName,

vegPackagePrice:
params.vegPackagePrice,

nonVegPackagePrice:
params.nonVegPackagePrice,

// 🔥 PLATES
vegPlates,
nonVegPlates,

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
Proceed to Pay ₹{totalPayment}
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
<Text style={{fontWeight:bold?"bold":"normal"}}>
{label}
</Text>
<Text style={{fontWeight:bold?"bold":"normal"}}>
{value}
</Text>
</View>
);
}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F6F7FB",
padding:16
},

title:{
fontSize:24,
fontWeight:"bold",
textAlign:"center",
marginBottom:16
},

typeCard:{
backgroundColor:"#fff",
padding:14,
borderRadius:14,
alignItems:"center",
marginTop:60,
marginBottom:10,
elevation:3
},

typeTitle:{
fontSize:14,
color:"#666"
},

typeValue:{
fontSize:18,
fontWeight:"bold",
color:"#16a34a"
},

card:{
backgroundColor:"#fff",
padding:20,
borderRadius:16,
marginTop:10,
elevation:3
},

row:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:8
},

label:{
flex:1,
fontSize:14
},

price:{
fontSize:14,
fontWeight:"600"
},

divider:{
height:1,
backgroundColor:"#ddd",
marginVertical:12
},

button:{
backgroundColor:"#F4C542",
padding:16,
borderRadius:25,
alignItems:"center",
marginTop:25
},

btnText:{
fontWeight:"bold",
fontSize:16
}

});