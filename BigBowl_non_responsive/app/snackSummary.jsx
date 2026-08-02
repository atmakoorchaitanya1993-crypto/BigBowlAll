import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

export default function SnackSummary(){

const router = useRouter();
const params = useLocalSearchParams();

/* PACKAGE */

const menu = params.menu;
const totalGuests = Number(params.totalGuests || 0);

/* PRICES */

const vegPrice = 150;
const nonVegPrice = 200;
const customPrice = Number(params.boxPrice || 0);

/* CALCULATIONS */

let subTotal = 0;

if(menu==="veg"){
subTotal = vegPrice * totalGuests;
}
else if(menu==="nonveg"){
subTotal = nonVegPrice * totalGuests;
}
else{
subTotal = customPrice * totalGuests;
}

/* BILL */

const delivery = 1500;
const gst = Math.round((subTotal + delivery) * 0.18);
const discount = Math.round((subTotal + delivery) * 0.15);

const totalCost = subTotal + delivery + gst - discount;

return(

<View style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

<Text style={styles.title}>Order Summary</Text>

<View style={styles.card}>

{menu==="veg" && (

<View style={styles.row}>
<Text>Veg Snack Box (₹150 × {totalGuests})</Text>
<Text>₹{vegPrice * totalGuests}</Text>
</View>

)}

{menu==="nonveg" && (

<View style={styles.row}>
<Text>Non-Veg Snack Box (₹200 × {totalGuests})</Text>
<Text>₹{nonVegPrice * totalGuests}</Text>
</View>

)}

{menu==="custom" && (

<View style={styles.row}>
<Text>Custom Snack Box (₹{customPrice} × {totalGuests})</Text>
<Text>₹{customPrice * totalGuests}</Text>
</View>

)}

<View style={styles.divider}/>

<View style={styles.row}>
<Text>Delivery</Text>
<Text>₹{delivery}</Text>
</View>

<View style={styles.row}>
<Text>GST (18%)</Text>
<Text>₹{gst}</Text>
</View>

<View style={styles.row}>
<Text>Discount</Text>
<Text style={{color:"red"}}>- ₹{discount}</Text>
</View>

<View style={styles.divider}/>

<View style={styles.row}>
<Text style={styles.total}>Total Payment</Text>
<Text style={styles.total}>₹{totalCost}</Text>
</View>

</View>

<TouchableOpacity
style={styles.button}
onPress={()=>router.push({
pathname:"/cart",
params:{
...params,
type:"snacks",
menu,
totalGuests,
vegPrice,
nonVegPrice,
price:customPrice,
deliveryCharge:delivery,
gst,
discount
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

container:{flex:1,backgroundColor:"#F4F4F6",padding:20},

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
marginVertical:10
},

total:{
fontSize:18,
fontWeight:"bold"
},

button:{
backgroundColor:"#F4C542",
padding:15,
borderRadius:25,
alignItems:"center",
marginTop:25
}

});