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
const CARD_WIDTH = (width - 58) / 3;

export default function MealMenu(){

const router = useRouter();
const params = useLocalSearchParams();

// 🔥 SAFE CONVERSION
const vegPlates = Number(params.vegPlates ?? 0);
const nonVegPlates = Number(params.nonVegPlates ?? 0);

console.log("MEAL MENU PARAMS:", params);
console.log("PLATES:", vegPlates, nonVegPlates);

const [packages,setPackages] = useState([]);
const [rulesMap,setRulesMap] = useState({});

const [selectedVeg,setSelectedVeg] = useState(null);
const [selectedNonVeg,setSelectedNonVeg] = useState(null);

useEffect(()=>{
fetchPackages();
},[]);

// FETCH
async function fetchPackages(){
const { data } = await supabase
.from("packages")
.select("*")
.eq("category","meal")
.order("id",{ascending:true});

setPackages(data || []);
if(data?.length) loadRules(data);
}

// RULES
async function loadRules(pkgs){
let map = {};
for(let p of pkgs){
const { data } = await supabase
.from("package_rules")
.select("*")
.eq("package_id", p.id);

map[p.id] = data || [];
}
setRulesMap(map);
}

// SPLIT
const vegPackages = packages.slice(0,3);
const nonVegPackages = packages.slice(3,6);

// CARD
function renderCard(data,type){

const rules = rulesMap[data.id] || [];

const isSelected =
type==="veg"
? selectedVeg?.id===data.id
: selectedNonVeg?.id===data.id;

const total = rules.reduce(
(sum,r)=>sum+Number(r.max_select || 0),0
);

const color = type==="veg" ? "#2F7D20" : "#C62828";

return(
<View key={data.id} style={[
styles.card,
isSelected && {borderWidth:2,borderColor:color}
]}>

<View style={[styles.ribbon,{borderColor:color}]}>
<Text style={[styles.ribbonText,{color}]}>
{data.name}
</Text>
</View>

<Text style={styles.price}>
₹{data.price} per plate
</Text>

<View style={{marginTop:8}}>
{rules.map(r=>(
<View key={r.id} style={styles.rowLine}>
<Text style={styles.rowLabel}>{r.category}</Text>
<Text style={styles.rowValue}>{r.max_select}</Text>
</View>
))}

<View style={styles.rowLine}>
<Text style={[styles.rowLabel,{fontWeight:"900"}]}>
Total
</Text>
<Text style={[styles.rowValue,{fontWeight:"900"}]}>
{total}
</Text>
</View>
</View>

<TouchableOpacity
style={styles.selectBtn}
onPress={()=>{
type==="veg" ? setSelectedVeg(data) : setSelectedNonVeg(data)
}}>
<Text style={styles.selectText}>
{isSelected ? "Selected" : "Select"}
</Text>
</TouchableOpacity>

</View>
);
}

// CONTINUE
function handleContinue(){

if(!selectedVeg || !selectedNonVeg){
return;
}

// 🔥 VEG ITEM SELECTION FIRST
router.push({

pathname:"/mealItemSelection",

params:{

// 🔥 KEEP OLD PARAMS
...params,

// 🔥 ORDER TYPE
orderType:"mealbox",

// 🔥 EVENT DETAILS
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

// 🔥 PACKAGES
vegPackageId:
selectedVeg.id,

vegPackageName:
selectedVeg.name,

vegPackagePrice:
selectedVeg.price,

nonVegPackageId:
selectedNonVeg.id,

nonVegPackageName:
selectedNonVeg.name,

nonVegPackagePrice:
selectedNonVeg.price,

// 🔥 PLATES
vegPlates:
params.vegPlates,

nonVegPlates:
params.nonVegPlates,

// 🔥 STEP
step:"veg"
}
});

}

return(
<SafeAreaView style={styles.container}>
<ScrollView contentContainerStyle={styles.scrollContent}>

<View style={{height:60}} />

<Text style={styles.mainHeading}>
Meal Box Packages
</Text>

<Text style={[styles.sectionTitle,{color:"#2F7D20"}]}>
🌿 Vegetarian Packages
</Text>

<View style={styles.row}>
{vegPackages.map(i=>renderCard(i,"veg"))}
</View>

<Text style={[styles.sectionTitle,{marginTop:28,color:"#C62828"}]}>
🍗 Non-Veg Packages
</Text>

<View style={styles.row}>
{nonVegPackages.map(i=>renderCard(i,"nonveg"))}
</View>

{/* 🔥 CUSTOM */}
<TouchableOpacity
style={styles.customMealBtn}
onPress={()=>router.push({
pathname:"/customMealSelection",
params:{
vegPlates,
nonVegPlates,
orderType:"meal"
}
})}
>
<Text style={styles.customMealTitle}>
✨ Create Custom Meal Box
</Text>
<Text style={styles.customMealSub}>
Choose items from all vendors • Dynamic pricing
</Text>
</TouchableOpacity>

{/* SUMMARY */}
<View style={styles.summaryCard}>
<Text style={styles.summaryHeading}>Selected Packages</Text>

<Text>
Veg: <Text style={{color:"#2F7D20",fontWeight:"bold"}}>
{selectedVeg?.name || "Not Selected"}
</Text>
</Text>

<Text>
Non-Veg: <Text style={{color:"#C62828",fontWeight:"bold"}}>
{selectedNonVeg?.name || "Not Selected"}
</Text>
</Text>
</View>

<TouchableOpacity
disabled={!selectedVeg || !selectedNonVeg}
style={[styles.continueBtn,(!selectedVeg||!selectedNonVeg)&&{opacity:0.5}]}
onPress={handleContinue}
>
<Text style={styles.continueText}>
Continue to Item Selection
</Text>
</TouchableOpacity>

</ScrollView>
</SafeAreaView>
);
}

const styles = StyleSheet.create({
container:{flex:1,backgroundColor:"#F4F4F4"},
scrollContent:{paddingBottom:40},
mainHeading:{fontSize:30,fontWeight:"900",textAlign:"center",marginBottom:24},
sectionTitle:{fontSize:24,fontWeight:"900",textAlign:"center",marginBottom:22},
row:{flexDirection:"row",flexWrap:"wrap",paddingHorizontal:12},
card:{width:CARD_WIDTH,backgroundColor:"#fff",borderRadius:24,padding:12,marginBottom:16,marginRight:10},
ribbon:{paddingVertical:14,borderRadius:40,alignItems:"center",borderWidth:2},
ribbonText:{fontWeight:"900",fontSize:16},
price:{fontWeight:"900",textAlign:"center",marginBottom:12},
rowLine:{flexDirection:"row",justifyContent:"space-between"},
rowLabel:{fontSize:12},
rowValue:{fontSize:12,fontWeight:"700"},
selectBtn:{backgroundColor:"#f4c543",padding:12,borderRadius:30,alignItems:"center"},
selectText:{fontWeight:"900"},
summaryCard:{backgroundColor:"#fff",margin:16,padding:18,borderRadius:20},
summaryHeading:{textAlign:"center",fontWeight:"900",marginBottom:10},
continueBtn:{backgroundColor:"#F7B500",margin:20,padding:18,borderRadius:40,alignItems:"center"},
continueText:{color:"#fff",fontWeight:"900"},
customMealBtn:{backgroundColor:"#fff7df",margin:16,padding:20,borderRadius:24,alignItems:"center"},
customMealTitle:{fontSize:18,fontWeight:"900"},
customMealSub:{fontSize:13,textAlign:"center"}
});