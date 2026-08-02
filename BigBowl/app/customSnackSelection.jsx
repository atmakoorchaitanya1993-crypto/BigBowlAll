import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 3;

export default function CustomSnacksSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const [items,setItems] = useState([]);
const [selected,setSelected] = useState([]);

// 🔥 FETCH ALL ITEMS
useEffect(()=>{
fetchItems();
},[]);

async function fetchItems(){

const { data,error } = await supabase
.from("items")
.select("*")
.or(
"category.ilike.%snack%,category.ilike.%sandwich%,category.ilike.%burger%,category.ilike.%fries%,category.ilike.%pizza%,category.ilike.%beverage%,category.ilike.%dessert%"
)
.order("category",{ascending:true});

if(error){
console.log(error);
return;
}

setItems(data || []);

}

// 🔥 GROUP
const grouped = useMemo(()=>{

let obj = {};

items.forEach(item=>{

const key =
(item.category || "others")
.toLowerCase()
.replaceAll(" ","")
.replaceAll("_","");

if(!obj[key]){
obj[key] = [];
}

obj[key].push(item);

});

return obj;

},[items]);

// 🔥 ORDER
const CATEGORY_ORDER = [
"snacks",
"sandwiches",
"burgers",
"fries",
"pizza",
"beverages",
"desserts"
];

const sortedCategories =
CATEGORY_ORDER.filter(
cat => grouped[cat]
);

// 🔥 TOGGLE
function toggleItem(item){

const exists =
selected.find(i=>i.id===item.id);

if(exists){

setSelected(
selected.filter(i=>i.id!==item.id)
);

return;

}

setSelected([...selected,item]);

}

// 🔥 TOTAL
const total =
selected.reduce(
(sum,item)=>
sum + Number(item.price || 0),
0
);

// 🔥 GST

// 🔥 PLATFORM FEE


// 🔥 FINAL
const finalTotal =
total ;

// 🔥 FOOD TYPE
function isVeg(item){

return (
item.food_type || "veg"
).toLowerCase() === "veg";

}

// 🔥 PROCEED
function handleProceed(){

if(selected.length === 0){
  Alert.alert(
    "Select items",
    "Please choose snack items"
  );
  return;
}

// 🔥 CALCULATE ONLY CUSTOM PRICE HERE
const totalPrice = selected.reduce(
  (sum,item)=> sum + Number(item.price || 0),
  0
);

// 🔥 TOTAL BOXES (or use your own variable if exists)
const totalBoxes = selected.length;

router.push({
pathname:"/snackSummary",
params:{

// ✅ MARK CUSTOM FLOW
isCustom:"true",

// ✅ REQUIRED FOR SUMMARY
customPrice: totalPrice,
totalBoxes: totalBoxes,

// ✅ OPTIONAL (safe fallback)
vegBoxes: params.vegBoxes || 0,
nonVegBoxes: params.nonVegBoxes || 0,

// ✅ OPTIONAL (if you want to show items later)
selectedItems: JSON.stringify(selected)

}
});

}

return(

<SafeAreaView style={styles.container}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{
paddingBottom:40
}}
>

<View style={{height:60}} />

{/* TITLE */}
<Text style={styles.title}>
✨ Custom Snack Box
</Text>

<Text style={styles.subtitle}>
Choose snacks from all vendors
</Text>

{/* CATEGORIES */}
{sortedCategories.map(cat=>{

const title =
cat.charAt(0).toUpperCase() +
cat.slice(1);

return(

<View
key={cat}
style={{marginBottom:22}}
>

{/* HEADER */}
<View style={styles.sectionHeader}>

<Text style={styles.sectionTitle}>
{title}
</Text>

</View>

{/* GRID */}
<View style={styles.grid}>

{grouped[cat].map((item,index)=>{

const selectedItem =
selected.find(i=>i.id===item.id);

return(

<TouchableOpacity
key={item.id}
activeOpacity={0.9}
style={[

styles.itemCard,

selectedItem &&
styles.selectedCard,

{
marginRight:
index % 3 !== 2
? 6
: 0
}

]}
onPress={()=>
toggleItem(item)
}
>

{/* IMAGE */}
<Image
source={{
uri:
item.image_url ||
"https://via.placeholder.com/150"
}}
style={styles.image}
/>

{/* VEG/NONVEG DOT */}
<View
style={{
width:14,
height:14,
borderRadius:10,
marginBottom:8,
borderWidth:1.5,
borderColor:
isVeg(item)
? "#2F7D20"
: "#C62828",
alignItems:"center",
justifyContent:"center"
}}
>

<View
style={{
width:8,
height:8,
borderRadius:10,
backgroundColor:
isVeg(item)
? "#2F7D20"
: "#C62828"
}}
/>

</View>

{/* NAME */}
<Text style={styles.itemName}>
{item.name}
</Text>

{/* PRICE */}
<Text style={styles.itemPrice}>
₹{item.price}
</Text>

{/* CHECK */}
<Ionicons
name={
selectedItem
? "checkbox"
: "square-outline"
}
size={18}
color={
selectedItem
? "#16A34A"
: "#666"
}
/>

</TouchableOpacity>

);

})}

</View>

</View>

);

})}

{/* TOTAL CARD */}
<View style={styles.totalCard}>

<View style={styles.totalRow}>
<Text style={styles.totalLabel}>
Items Selected
</Text>

<Text style={styles.totalValue}>
{selected.length}
</Text>
</View>

<View style={styles.totalRow}>
<Text style={styles.totalLabel}>
Subtotal
</Text>

<Text style={styles.totalValue}>
₹{Math.round(total)}
</Text>
</View>




<View
style={[
styles.totalRow,
{
marginTop:10,
paddingTop:10,
borderTopWidth:1,
borderColor:"#eee"
}
]}
>
<Text style={styles.finalLabel}>
Total
</Text>

<Text style={styles.finalAmount}>
₹{Math.round(finalTotal)}
</Text>
</View>

</View>

{/* BUTTON */}
<TouchableOpacity
style={styles.proceedBtn}
onPress={handleProceed}
>

<Text style={styles.proceedText}>
Proceed
</Text>

</TouchableOpacity>

<View style={{height:40}} />

</ScrollView>

</SafeAreaView>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F4F4F4"
},

title:{
fontSize:28,
fontWeight:"900",
textAlign:"center",
marginBottom:8,
color:"#111"
},

subtitle:{
textAlign:"center",
fontSize:14,
marginBottom:26,
color:"#666"
},

sectionHeader:{
backgroundColor:"#EEF2FF",
paddingVertical:10,
borderRadius:14,
marginHorizontal:12,
marginBottom:12,
alignItems:"center"
},

sectionTitle:{
fontSize:16,
fontWeight:"900",
color:"#4338CA"
},

grid:{
flexDirection:"row",
flexWrap:"wrap",
paddingHorizontal:12
},

itemCard:{
width:ITEM_WIDTH,
backgroundColor:"#fff",
borderRadius:18,
padding:10,
marginBottom:10,

shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
shadowOffset:{
width:0,
height:4
},

elevation:4,

alignItems:"center"
},

selectedCard:{
borderWidth:2,
borderColor:"#16A34A",
backgroundColor:"#F0FDF4"
},

image:{
width:70,
height:70,
borderRadius:14,
marginBottom:8
},

itemName:{
fontSize:12,
fontWeight:"700",
textAlign:"center",
marginBottom:5,
color:"#222"
},

itemPrice:{
fontSize:13,
fontWeight:"900",
marginBottom:6,
color:"#111"
},

totalCard:{
backgroundColor:"#fff",
marginHorizontal:16,
marginTop:20,
padding:20,
borderRadius:22,

shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
shadowOffset:{
width:0,
height:4
},

elevation:4
},

totalRow:{
flexDirection:"row",
justifyContent:"space-between",
marginBottom:8
},

totalLabel:{
fontSize:14,
color:"#444"
},

totalValue:{
fontSize:14,
fontWeight:"700",
color:"#111"
},

finalLabel:{
fontSize:18,
fontWeight:"900",
color:"#111"
},

finalAmount:{
fontSize:24,
fontWeight:"900",
color:"#16A34A"
},

proceedBtn:{
backgroundColor:"#F7B500",
marginHorizontal:width*0.14,
paddingVertical:18,
borderRadius:40,
alignItems:"center",
marginTop:24
},

proceedText:{
fontSize:16,
fontWeight:"900",
color:"#fff"
}

});