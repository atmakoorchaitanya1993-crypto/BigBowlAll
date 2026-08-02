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
const CARD_WIDTH = (width - 44) / 2;

export default function SnacksMenu(){

const router = useRouter();
const params = useLocalSearchParams();

const [packages,setPackages] = useState([]);
const [rulesMap,setRulesMap] = useState({});

const [selectedVeg,setSelectedVeg] = useState(null);
const [selectedNonVeg,setSelectedNonVeg] = useState(null);

useEffect(()=>{
fetchPackages();
},[]);

// 🔥 FETCH SNACK PACKAGES
async function fetchPackages(){

const { data,error } = await supabase
.from("packages")
.select("*")
.eq("category","snack")
.order("id",{ascending:true});

if(error){
console.log(error);
return;
}

setPackages(data || []);

if(data?.length){
loadRules(data);
}
console.log("PACKAGES:", data);
}

// 🔥 LOAD RULES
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

// 🔥 ONLY 2 PACKAGES
const vegPackages = packages.filter(p =>
p.name?.toLowerCase().includes("veg")
);

const nonVegPackages = packages.filter(p =>
p.name?.toLowerCase().includes("nv") ||
p.name?.toLowerCase().includes("non")
);

// 🔥 FORMAT
function formatCategory(cat=""){

const key = cat.toLowerCase().replace("_","");

const map = {
snacks:"Snacks",
fries:"Fries",
sandwiches:"Sandwich",
burgers:"Burger",
pizza:"Pizza",
beverages:"Drinks",
desserts:"Dessert"
};

return map[key] || cat;

}

// 🔥 CARD
function renderCard(data,type){

const rules = rulesMap[data.id] || [];

const isSelected =
type==="veg"
? selectedVeg?.id===data.id
: selectedNonVeg?.id===data.id;

const total = rules.reduce(
(sum,r)=>sum+Number(r.max_select || 0),
0
);

const vegTheme = type==="veg";

const borderColor =
vegTheme
? "#2F7D20"
: "#C62828";

const textColor =
vegTheme
? "#2F7D20"
: "#C62828";

return(

<View
key={data.id}
style={[
styles.card,
isSelected && {
borderWidth:2,
borderColor:borderColor
}
]}
>

{/* TOP */}
<View
style={[
styles.ribbon,
{
borderColor:borderColor
}
]}
>

<Text
style={[
styles.ribbonText,
{
color:textColor
}
]}
>
{data.name}
</Text>

</View>

{/* PRICE */}
<Text style={styles.price}>
₹{data.price} per box
</Text>

{/* RULES */}
<View style={{marginTop:8}}>

{rules.map((r)=>(

<View key={r.id} style={styles.rowLine}>

<Text style={styles.rowLabel}>
{formatCategory(r.category)}
</Text>

<Text style={styles.rowValue}>
{r.max_select}
</Text>

</View>

))}

<View style={styles.rowLine}>

<Text style={[
styles.rowLabel,
{fontWeight:"900"}
]}>
Total
</Text>

<Text style={[
styles.rowValue,
{fontWeight:"900"}
]}>
{total}
</Text>

</View>

</View>

{/* BUTTON */}
<TouchableOpacity
activeOpacity={0.9}
style={styles.selectBtn}
onPress={()=>{

if(type==="veg"){
setSelectedVeg(data);
}else{
setSelectedNonVeg(data);
}

}}
>

<Text style={styles.selectText}>
{isSelected ? "Selected" : "Select"}
</Text>

</TouchableOpacity>

</View>

);

}

// 🔥 CONTINUE
function handleContinue(){

if(!selectedVeg || !selectedNonVeg){
return;
}

router.push({

pathname:"/snackItemSelection",

params:{

// 🔥 KEEP OLD PARAMS
...params,

// 🔥 ORDER TYPE
orderType:"snackbox",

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

// 🔥 VEG PACKAGE
vegPackageId:
selectedVeg.id,

vegPackageName:
selectedVeg.name,

vegPackagePrice:
selectedVeg.price,

// 🔥 NONVEG PACKAGE
nonVegPackageId:
selectedNonVeg.id,

nonVegPackageName:
selectedNonVeg.name,

nonVegPackagePrice:
selectedNonVeg.price,

// 🔥 BOXES
vegBoxes:
Number(params.vegBoxes ?? 0),

nonVegBoxes:
Number(params.nonVegBoxes ?? 0),

// 🔥 STEP
step:"veg"
}
});

}

return(

<SafeAreaView style={styles.container}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={styles.scrollContent}
>

<View style={{height:60}} />

{/* HEADING */}
<Text style={styles.mainHeading}>
Snack Box Packages
</Text>

{/* VEG */}
<Text
style={[
styles.sectionTitle,
{
color:"#2F7D20"
}
]}
>
🌿 Veg Snack Box
</Text>

<View style={styles.row}>
{vegPackages.map(item=>
renderCard(item,"veg")
)}
</View>

{/* NONVEG */}
<Text
style={[
styles.sectionTitle,
{
marginTop:28,
color:"#C62828"
}
]}
>
🍗 Non-Veg Snack Box
</Text>

<View style={styles.row}>
{nonVegPackages.map(item=>
renderCard(item,"nonveg")
)}
</View>

{/* 🔥 CUSTOM SNACK BOX */}
<TouchableOpacity
activeOpacity={0.9}
style={styles.customMealBtn}
onPress={()=>
router.push({
pathname:"/customSnackSelection",
params:{
vegBoxes: Number(params.vegBoxes ?? 0),
nonVegBoxes: Number(params.nonVegBoxes ?? 0),
}
})
}
>

<Text style={styles.customMealTitle}>
✨ Create Custom Snack Box
</Text>

<Text style={styles.customMealSub}>
Choose snacks from all vendors • Mix Veg & Non-Veg • Dynamic pricing
</Text>

</TouchableOpacity>

{/* SUMMARY */}
<View style={styles.summaryCard}>

<Text style={styles.summaryHeading}>
Selected Packages
</Text>

<Text style={styles.summaryText}>
Veg :
{" "}
<Text style={{
fontWeight:"900",
color:"#2F7D20"
}}>
{selectedVeg?.name || "Not Selected"}
</Text>
</Text>

<Text style={styles.summaryText}>
Non-Veg :
{" "}
<Text style={{
fontWeight:"900",
color:"#C62828"
}}>
{selectedNonVeg?.name || "Not Selected"}
</Text>
</Text>

</View>

{/* CONTINUE */}
<TouchableOpacity
activeOpacity={0.9}
disabled={!selectedVeg || !selectedNonVeg}
style={[
styles.continueBtn,
(!selectedVeg || !selectedNonVeg) && {
opacity:0.5
}
]}
onPress={handleContinue}
>

<Text style={styles.continueText}>
Continue to Item Selection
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

scrollContent:{
paddingBottom:40
},

mainHeading:{
fontSize:30,
fontWeight:"900",
textAlign:"center",
marginBottom:24,
color:"#111"
},

sectionTitle:{
fontSize:24,
fontWeight:"900",
textAlign:"center",
marginBottom:22
},

row:{
flexDirection:"row",
justifyContent:"center",
paddingHorizontal:12
},

card:{
width:CARD_WIDTH,
backgroundColor:"#fff",
borderRadius:24,
padding:14,
marginBottom:16,

shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
shadowOffset:{
width:0,
height:4
},

elevation:4,

borderWidth:1,
borderColor:"#E8E8E8"
},

ribbon:{
paddingVertical:14,
borderRadius:40,
alignItems:"center",
marginBottom:12,
backgroundColor:"#fff",
borderWidth:2
},

ribbonText:{
fontWeight:"900",
fontSize:16
},

price:{
fontWeight:"900",
marginBottom:12,
textAlign:"center",
fontSize:15,
color:"#222"
},

rowLine:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:3
},

rowLabel:{
fontSize:12,
color:"#222"
},

rowValue:{
fontSize:12,
fontWeight:"700",
color:"#111"
},

selectBtn:{
backgroundColor:"#f4c543",
paddingVertical:12,
borderRadius:30,
alignItems:"center",
marginTop:14
},

selectText:{
fontWeight:"900",
fontSize:15,
color:"#111"
},

customMealBtn:{
backgroundColor:"#fff7df",
marginHorizontal:16,
marginTop:18,
padding:20,
borderRadius:24,

borderWidth:2,
borderColor:"#f4c543",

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

customMealTitle:{
fontSize:18,
fontWeight:"900",
color:"#111",
marginBottom:6
},

customMealSub:{
fontSize:13,
textAlign:"center",
color:"#555",
lineHeight:20
},

summaryCard:{
backgroundColor:"#fff",
marginHorizontal:16,
marginTop:26,
padding:18,
borderRadius:20,

shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
shadowOffset:{
width:0,
height:4
},

elevation:4
},

summaryHeading:{
fontSize:17,
fontWeight:"900",
marginBottom:12,
textAlign:"center"
},

summaryText:{
fontSize:14,
marginBottom:8,
color:"#222"
},

continueBtn:{
backgroundColor:"#F7B500",
marginHorizontal:width*0.12,
padding:18,
borderRadius:40,
alignItems:"center",
marginTop:26
},

continueText:{
color:"#fff",
fontWeight:"900",
fontSize:17
}

});