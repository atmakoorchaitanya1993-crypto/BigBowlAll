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

export default function CustomMealSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const [items,setItems] = useState([]);
const [selected,setSelected] = useState([]);

useEffect(()=>{
fetchItems();
},[]);

// 🔥 FETCH ALL ITEMS
async function fetchItems(){

const { data,error } = await supabase
.from("items")
.select("*")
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

const CATEGORY_ORDER = [
"starters",
"maincourse",
"breads",
"rice",
"biryani",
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

// 🔥 FOOD TYPE
function isVeg(item){

return (
item.food_type || "veg"
).toLowerCase() === "veg";

}

// 🔥 PROCEED
function handleProceed(){

if(selected.length === 0){
  Alert.alert("Select items");
  return;
}

// 🔥 TOTAL PRICE (sum of items)
const totalPrice = selected.reduce(
  (sum,item)=> sum + Number(item.price || 0),
  0
);

// 🔥 TOTAL BOXES (important)
const totalBoxes = selected.length;

router.push({
  pathname:"/mealSummary",
  params:{

    // ✅ IMPORTANT → enable custom mode
    isCustom:"true",

    // ✅ REQUIRED FOR SUMMARY
    customPrice: totalPrice,
    totalBoxes: totalBoxes,

    // ✅ OPTIONAL (for future use)
    selectedItems: JSON.stringify(selected),

    // keep these if needed
    vegPlates: params.vegPlates || 0,
    nonVegPlates: params.nonVegPlates || 0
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

<Text style={styles.title}>
✨ Custom Meal Box
</Text>

<Text style={styles.subtitle}>
Choose any items from all vendors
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

{/* FOOD DOT */}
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

{/* TOTAL */}
<View style={styles.totalCard}>

<Text style={styles.totalText}>
Selected Items : {selected.length}
</Text>

<Text style={styles.totalAmount}>
₹{Math.round(total)}
</Text>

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

elevation:4,

alignItems:"center"
},

totalText:{
fontSize:15,
fontWeight:"700",
marginBottom:6
},

totalAmount:{
fontSize:28,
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