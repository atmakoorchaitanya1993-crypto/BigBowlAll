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

export default function SnackItemSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const step = params.step || "veg";
const vegBoxes = Number(params.vegBoxes ?? 0);
const nonVegBoxes = Number(params.nonVegBoxes ?? 0);
// 🔥 PACKAGE
const packageId =
step==="veg"
? params.vegPackageId
: params.nonVegPackageId;

const packageName =
step==="veg"
? params.vegPackageName
: params.nonVegPackageName;

const packagePrice =
step==="veg"
? params.vegPackagePrice
: params.nonVegPackagePrice;

// 🔥 STATES
const [items,setItems] = useState([]);
const [rules,setRules] = useState({});
const [selected,setSelected] = useState({});

// 🔥 NORMALIZE
const norm = (v="")=>
v.toLowerCase()
.replaceAll(" ","")
.replaceAll("_","");

// 🔥 CATEGORY ORDER
const CATEGORY_ORDER = [
"snacks",
"sandwiches",
"burgers",
"fries",
"pizza",
"beverages",
"desserts"
];

// 🔥 FETCH
useEffect(() => {

  // 🔥 RESET
  setSelected({});
  setItems([]);
  setRules({});

  fetchData();

  console.log("STEP:", step);
  console.log("PACKAGE:", packageId);

}, [step, packageId]);

async function fetchData(){

// 🔥 PACKAGE ITEMS
const { data: packageItems } = await supabase
.from("package_items")
.select("item_id")
.eq("package_id", packageId);

const ids =
packageItems?.map(i=>i.item_id) || [];

// 🔥 ITEMS
const { data: itemsData } = await supabase
.from("items")
.select("*")
.in("id", ids);

setItems(itemsData || []);

// 🔥 RULES
const { data: rulesData } = await supabase
.from("package_rules")
.select("*")
.eq("package_id", packageId);

let obj = {};

rulesData?.forEach(r=>{
obj[norm(r.category)] = r.max_select;
});

setRules(obj);

}

// 🔥 GROUP
const grouped = useMemo(()=>{

let obj = {};

items.forEach(item=>{

const key = norm(item.category);

if(!obj[key]){
obj[key] = [];
}

obj[key].push(item);

});

return obj;

},[items]);

// 🔥 SORT
const sortedCategories =
CATEGORY_ORDER.filter(
cat => grouped[cat]
);

// 🔥 TOGGLE
function toggleItem(cat,id){

const limit = rules[cat] || 0;

const current = selected[cat] || [];

if(current.includes(id)){

setSelected({
...selected,
[cat]: current.filter(i=>i!==id)
});

return;
}

if(current.length >= limit){

Alert.alert(
"Limit Reached",
`Only ${limit} items allowed`
);

return;
}

setSelected({
...selected,
[cat]: [...current,id]
});

}

// 🔥 CHECK
const allSelected =
sortedCategories.every(cat=>{
return (
(selected[cat]?.length || 0)
=== rules[cat]
);
});

// 🔥 PROCEED
function handleProceed(){

  if(!allSelected){

    Alert.alert(
      "Complete Selection",
      "Please select all required items"
    );

    return;
  }

  console.log("SELECTED:", selected);

  // 🔥 PREVIOUS VEG IDS
  let previous = [];

  try{

    previous = JSON.parse(
      params.selectedVegItems || "[]"
    );

  }catch{}

  // 🔥 CURRENT IDS
  const current =
    Object.values(selected).flat();

  // 🔥 FINAL IDS
  const finalItems = [
    ...new Set([
      ...previous,
      ...current
    ])
  ];

  // 🔥 VEG → NONVEG
  if(step === "veg"){

    router.push({

      pathname:"/snackItemSelection",

      params:{

        ...params,

        step:"nonveg",

        // 🔥 IMPORTANT
        nonVegPackageId:
        params.nonVegPackageId,

        nonVegPackageName:
        params.nonVegPackageName,

        nonVegPackagePrice:
        params.nonVegPackagePrice,

        // 🔥 VEG IDS
        selectedVegItems:
        JSON.stringify(
          Object.values(selected).flat()
        ),

        // 🔥 VEG CATEGORY OBJECT
        vegSelectedItems:
        JSON.stringify(selected),

        vegBoxes,
        nonVegBoxes
      }
    });

    return;
  }

  // 🔥 FINAL SUMMARY
  router.push({

    pathname:"/snackSummary",

    params:{

      ...params,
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

      // 🔥 ALL IDS
      selectedItems:
      JSON.stringify(finalItems),

      // 🔥 VEG CATEGORY OBJECT
      vegSelectedItems:
      params.vegSelectedItems,

      // 🔥 NONVEG CATEGORY OBJECT
      nonVegSelectedItems:
      JSON.stringify(selected),

      vegBoxes,
      nonVegBoxes,

      vegPackagePrice:
      params.vegPackagePrice,

      nonVegPackagePrice:
      params.nonVegPackagePrice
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
{step==="veg"
? "🌿 Veg Snack Selection"
: "🍗 Non-Veg Snack Selection"}
</Text>

{/* PACKAGE */}
<View style={styles.packageCard}>

<Text style={styles.packageTitle}>
{packageName}
</Text>

<Text style={styles.packagePrice}>
₹{packagePrice} per box
</Text>

<Text style={styles.packageSub}>
Choose snack items from package
</Text>

</View>

{/* CATEGORIES */}
{sortedCategories.map(cat=>{

const limit = rules[cat] || 0;

const count =
selected[cat]?.length || 0;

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
{title} ({count}/{limit})
</Text>

</View>

{/* GRID */}
<View style={styles.grid}>

{grouped[cat].map((item,index)=>{

const isSelected =
selected[cat]?.includes(item.id);

const isVeg =
item.food_type==="veg";

return(

<TouchableOpacity
key={item.id}
activeOpacity={0.9}
style={[

styles.itemCard,

isSelected &&
styles.selectedCard,

{
marginRight:
index % 3 !== 2
? 6
: 0
}

]}
onPress={()=>
toggleItem(cat,item.id)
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
isSelected
? "checkbox"
: "square-outline"
}
size={18}
color={
isSelected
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

{/* BUTTON */}
<TouchableOpacity
activeOpacity={0.9}
disabled={!allSelected}
style={[
styles.proceedBtn,
!allSelected && {
opacity:0.5
}
]}
onPress={handleProceed}
>

<Text style={styles.proceedText}>
{step==="veg"
? "Continue to Non-Veg"
: "Continue to Summary"}
</Text>

</TouchableOpacity>

<View style={{height:20}} />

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
fontSize:24,
fontWeight:"900",
textAlign:"center",
marginBottom:20,
color:"#111"
},

packageCard:{
backgroundColor:"#fff",
marginHorizontal:12,
padding:18,
borderRadius:22,
marginBottom:26,

shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
shadowOffset:{
width:0,
height:4
},

elevation:4
},

packageTitle:{
fontSize:20,
fontWeight:"900",
textAlign:"center",
marginBottom:5,
color:"#111"
},

packagePrice:{
fontSize:15,
fontWeight:"800",
textAlign:"center",
marginBottom:4,
color:"#EAB308"
},

packageSub:{
textAlign:"center",
fontSize:13,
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
marginBottom:6,
color:"#222"
},

itemPrice:{
fontSize:13,
fontWeight:"900",
marginBottom:6,
color:"#111"
},

proceedBtn:{
backgroundColor:"#F7B500",
marginHorizontal:width*0.14,
paddingVertical:18,
borderRadius:40,
alignItems:"center",
marginTop:20
},

proceedText:{
fontSize:16,
fontWeight:"900",
color:"#fff"
}

});