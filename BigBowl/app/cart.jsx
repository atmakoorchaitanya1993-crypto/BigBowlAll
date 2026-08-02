import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

/* SIMPLE MEMORY CART */
let lastCart = null;

export default function Cart(){

const router = useRouter();
const params = useLocalSearchParams();

/* SAVE CART IF DATA EXISTS */
if(Object.keys(params).length > 0){
  lastCart = params;
}

/* USE LAST CART IF PARAMS EMPTY */
const data = Object.keys(params).length > 0 ? params : (lastCart || {});

/* TYPE */

const type = data.type || "catering";

/* PACKAGE DATA */

const vegPackage = data.vegPackage || "";
const nonVegPackage = data.nonVegPackage || "";

/* COUNTS */

const vegCount = Number(data.vegPlates || data.vegBoxes || 0);
const nonVegCount = Number(data.nonVegPlates || data.nonVegBoxes || 0);
const totalGuests = Number(data.totalGuests || vegCount + nonVegCount);

/* PRICES */

const vegPrice = Number(data.vegPrice || 0);
const nonVegPrice = Number(data.nonVegPrice || 0);
const customPrice = Number(data.price || 0);

/* SNACK MENU */

const menu = data.menu || "";

/* CUSTOM */

const isCustom = data.customItems ? true : false;

/* CALCULATIONS */

let subTotal = 0;

if(type === "snacks"){

  if(menu === "veg"){
    subTotal = vegPrice * totalGuests;
  }
  else if(menu === "nonveg"){
    subTotal = nonVegPrice * totalGuests;
  }
  else{
    subTotal = customPrice * totalGuests;
  }

}
else{

  const vegAmount = vegPrice * vegCount;
  const nonVegAmount = nonVegPrice * nonVegCount;
  const customAmount = customPrice * totalGuests;

  subTotal = isCustom ? customAmount : vegAmount + nonVegAmount;

}

/* EMPTY CART CHECK */

const hasItems = subTotal > 0;

/* BILL */

const delivery = Number(data.deliveryCharge || 1500);

const gst = Number(
  data.gst || Math.round((subTotal + delivery) * 0.18)
);

const discount = Number(
  data.discount || Math.round((subTotal + delivery) * 0.15)
);

const totalPayment = subTotal + delivery + gst - discount;

/* REMOVE */

const handleRemove = ()=>{
  lastCart = null;
  router.replace("/home");
};

/* EMPTY CART UI */

if(!hasItems){

return(

<View style={styles.container}>

<View style={styles.emptyContainer}>

<Text style={styles.emptyIcon}>🛒</Text>

<Text style={styles.emptyTitle}>
Your Cart is Empty
</Text>

<Text style={styles.emptySub}>
Add items to start ordering
</Text>

</View>

</View>

);

}

return(

<View style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

<Text style={styles.title}>Cart</Text>

<View style={styles.card}>

{/* SNACKS */}

{type === "snacks" && (

<View style={styles.row}>

<Text>

{menu==="veg" && `Veg Snack Box (₹${vegPrice} × ${totalGuests})`}
{menu==="nonveg" && `Non-Veg Snack Box (₹${nonVegPrice} × ${totalGuests})`}
{menu==="custom" && `Custom Snack Box (₹${customPrice} × ${totalGuests})`}

</Text>

<Text>₹{subTotal}</Text>

</View>

)}

{/* CATERING / PARTY / MEAL */}

{type !== "snacks" && !isCustom && (

<>

{vegCount > 0 && (

<View style={styles.row}>

<Text>
Veg {vegPackage} (₹{vegPrice} × {vegCount})
</Text>

<Text>₹{vegPrice * vegCount}</Text>

</View>

)}

{nonVegCount > 0 && (

<View style={styles.row}>

<Text>
Non-Veg {nonVegPackage} (₹{nonVegPrice} × {nonVegCount})
</Text>

<Text>₹{nonVegPrice * nonVegCount}</Text>

</View>

)}

</>

)}

{/* CUSTOM */}

{isCustom && (

<View style={styles.row}>

<Text>
Custom Menu (₹{customPrice} × {totalGuests})
</Text>

<Text>₹{customPrice * totalGuests}</Text>

</View>

)}

<View style={styles.divider}/>

<View style={styles.row}>
<Text>Subtotal</Text>
<Text>₹{subTotal}</Text>
</View>

<View style={styles.row}>
<Text>Delivery</Text>
<Text>₹{delivery}</Text>
</View>

<View style={styles.row}>
<Text>GST</Text>
<Text>₹{gst}</Text>
</View>

<View style={styles.row}>
<Text>Discount</Text>
<Text style={{color:"red"}}>- ₹{discount}</Text>
</View>

<View style={styles.divider}/>

<View style={styles.row}>
<Text style={styles.total}>Total Payment</Text>
<Text style={styles.total}>₹{totalPayment}</Text>
</View>

</View>

<TouchableOpacity
style={styles.removeBtn}
onPress={handleRemove}
>

<Text style={styles.removeText}>
Remove Package
</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.payBtn}
onPress={()=>router.push({
pathname:"/payment",
params:{
...data,
amount: totalPayment
}
})}
>

<Text style={styles.payText}>
Proceed to Payment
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
fontSize:26,
fontWeight:"bold",
textAlign:"center",
marginTop:80,
color:"#C89B00"
},

card:{
backgroundColor:"#fff",
padding:20,
borderRadius:15,
marginTop:20,
elevation:3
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

removeBtn:{
backgroundColor:"#fff",
borderWidth:1,
borderColor:"#F4C542",
padding:14,
borderRadius:25,
alignItems:"center",
marginTop:20
},

removeText:{
fontWeight:"bold",
color:"#F4C542"
},

payBtn:{
backgroundColor:"#F4C542",
padding:16,
borderRadius:30,
alignItems:"center",
marginTop:20
},

payText:{
fontSize:16,
fontWeight:"bold"
},

emptyContainer:{
flex:1,
justifyContent:"center",
alignItems:"center",
marginTop:120
},

emptyIcon:{
fontSize:70
},

emptyTitle:{
fontSize:20,
fontWeight:"bold",
marginTop:10
},

emptySub:{
fontSize:14,
color:"#777",
marginTop:5
}

});