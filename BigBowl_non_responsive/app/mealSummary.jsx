import { useLocalSearchParams, useRouter } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function MealSummary(){

const router = useRouter();
const params = useLocalSearchParams();

/* CHECK CUSTOM MENU */

const isCustom = params.customItems ? true : false;

/* GUEST COUNT */

const vegPlates = Number(params.vegPlates || 0);
const nonVegPlates = Number(params.nonVegPlates || 0);

const totalGuests = vegPlates + nonVegPlates;

/* PACKAGE PRICES */

const vegPrice = Number(params.vegPrice || 0);
const nonVegPrice = Number(params.nonVegPrice || 0);

/* CUSTOM PRICE */

const customPrice = Number(params.price || 0);

/* CALCULATIONS */

const vegAmount = vegPrice * vegPlates;
const nonVegAmount = nonVegPrice * nonVegPlates;

const customAmount = customPrice * totalGuests;

const subTotal = isCustom
? customAmount
: vegAmount + nonVegAmount;

const delivery = 1500;

const gst = Math.round((subTotal + delivery) * 0.18);
const discount = Math.round((subTotal + delivery) * 0.15);

const totalPayment = subTotal + delivery + gst - discount;

return(

<View style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

<Text style={styles.title}>Order Summary</Text>

<View style={styles.card}>

{/* PACKAGE MODE */}

{!isCustom && (

<>

<View style={styles.row}>
<Text>
Veg {params.vegPackage} (₹{vegPrice} × {vegPlates})
</Text>

<Text>
₹{vegAmount}
</Text>
</View>

<View style={styles.row}>
<Text>
Non-Veg {params.nonVegPackage} (₹{nonVegPrice} × {nonVegPlates})
</Text>

<Text>
₹{nonVegAmount}
</Text>
</View>

</>

)}

{/* CUSTOM MODE */}

{isCustom && (

<View style={styles.row}>
<Text>
Custom Menu (₹{customPrice} × {totalGuests})
</Text>

<Text>
₹{customAmount}
</Text>
</View>

)}

<View style={styles.divider}/>

<View style={styles.row}>
<Text>Subtotal</Text>
<Text>₹{subTotal}</Text>
</View>

<View style={styles.row}>
<Text>Delivery Charge</Text>
<Text>₹{delivery}</Text>
</View>

<View style={styles.row}>
<Text>GST (18%)</Text>
<Text>₹{gst}</Text>
</View>

<View style={styles.row}>
<Text>Discount (15%)</Text>
<Text style={{color:"red"}}>- ₹{discount}</Text>
</View>

<View style={styles.divider}/>

<View style={styles.row}>
<Text style={styles.total}>Total Payment</Text>
<Text style={styles.total}>₹{totalPayment}</Text>
</View>

</View>

<TouchableOpacity
style={styles.payBtn}
onPress={()=>router.push({
pathname:"/cart",
params:{
...params,
type:"meal",

vegPrice,
nonVegPrice,

vegPlates,
nonVegPlates,

/* CUSTOM MENU SUPPORT */

customItems: params.customItems || "",
price: customPrice,
totalGuests,

deliveryCharge:delivery,
gst,
discount,
}
})}
>

<Text style={{fontWeight:"bold"}}>
Continue to Cart
</Text>

</TouchableOpacity>

<View style={{height:40}}/>

</ScrollView>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F4F4F6",
padding:20
},

title:{
fontSize:24,
fontWeight:"bold",
textAlign:"center",
marginTop:80
},

card:{
backgroundColor:"#fff",
padding:20,
borderRadius:15,
marginTop:20
},

row:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:8
},

divider:{
height:1,
backgroundColor:"#ddd",
marginVertical:12
},

total:{
fontSize:18,
fontWeight:"bold"
},

payBtn:{
backgroundColor:"#F4C542",
padding:15,
borderRadius:25,
alignItems:"center",
marginTop:30
}

});