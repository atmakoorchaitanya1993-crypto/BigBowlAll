import { useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function MealItemSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const { vegPackage, nonVegPackage, step="veg", custom } = params;

const [selected,setSelected] = useState({});

/* PACKAGE LIMITS */

const packages = {

silverveg:{ limits:{ starters:1, main:2, breads:1, rice:1, desserts:1 }},
goldveg:{ limits:{ starters:2, main:3, breads:2, rice:1, desserts:1 }},
premiumveg:{ limits:{ starters:3, main:4, breads:2, rice:2, desserts:2 }},

silvernonveg:{ limits:{ starters:1, main:2, breads:1, rice:1, desserts:1 }},
goldnonveg:{ limits:{ starters:2, main:3, breads:2, rice:1, desserts:1 }},
premiumnonveg:{ limits:{ starters:3, main:4, breads:2, rice:2, desserts:2 }}

};

const getPackageKey = ()=>{

if(step==="veg") return (vegPackage || "Silver").toLowerCase()+"veg";

return (nonVegPackage || "Silver").toLowerCase()+"nonveg";

};

const limits = custom==="true" ? null : packages[getPackageKey()].limits;

/* MENU DATA */

const vegMenu = {

starters:["Paneer Tikka","Veg Seekh Kebab","Veg Manchurian","Corn Balls"],

main:[
"Paneer Butter Masala",
"Dal Tadka",
"Palak Paneer",
"Veg Kolhapuri",
"Malai Kofta",
"Kadai Paneer"
],

breads:["Butter Naan","Tandoori Roti","Garlic Naan"],

rice:["Jeera Rice","Peas Pulao","Veg Fried Rice"],

desserts:["Gulab Jamun","Rasgulla","Ice Cream","Rasmalai"]

};

const nonVegMenu = {

starters:["Chicken Tikka","Fish Fry","Chicken 65"],

main:[
"Butter Chicken",
"Mutton Rogan Josh",
"Chicken Curry",
"Egg Curry",
"Chicken Masala"
],

breads:["Butter Naan","Rumali Roti"],

rice:["Egg Fried Rice","Chicken Fried Rice"],

desserts:["Ice Cream","Brownie"]

};

/* CUSTOM MENU MIX */

const menuData =
custom==="true"
? {
starters:[...vegMenu.starters,...nonVegMenu.starters],
main:[...vegMenu.main,...nonVegMenu.main],
breads:[...vegMenu.breads,...nonVegMenu.breads],
rice:[...vegMenu.rice,...nonVegMenu.rice],
desserts:[...vegMenu.desserts,...nonVegMenu.desserts]
}
: step==="veg"
? vegMenu
: nonVegMenu;

/* CAPITALIZE */

const formatTitle = (text)=>{
return text.charAt(0).toUpperCase()+text.slice(1);
};

/* ITEM SELECT */

const toggleItem = (section,item)=>{

const current = selected[section] || [];

if(current.includes(item)){
setSelected({...selected,[section]:current.filter(i=>i!==item)});
return;
}

if(limits){

const limit = limits[section];

if(current.length>=limit){
Alert.alert("Limit Reached","Choose only "+limit+" items");
return;
}

}

setSelected({...selected,[section]:[...current,item]});

};

/* COUNT */

const itemCount =
Object.values(selected)
.reduce((t,a)=>t+a.length,0);

/* CUSTOM PRICE */

const calculateCustomPrice = ()=>{

let price = 0;

Object.values(selected).forEach(arr=>{

arr.forEach(item=>{

const name = item.toLowerCase();

if(name.includes("chicken")) price += 70;
else if(name.includes("mutton")) price += 90;
else if(name.includes("fish")) price += 80;
else if(name.includes("egg")) price += 50;
else price += 40;

});

});

return price;

};

/* CHECK COMPLETE */

const allSelected = limits
? Object.keys(limits).every(section=>{
return (selected[section]?.length || 0) === limits[section];
})
: itemCount>0;

/* SECTION UI WITH COUNTER */

const renderSection = (title,items)=>{

const selectedCount = selected[title]?.length || 0;
const limit = limits ? limits[title] : null;

return(

<View style={styles.section}>

<View style={styles.sectionHeader}>
<Text style={styles.sectionTitle}>
{formatTitle(title)}
{limit && ` (Choose ${selectedCount}/${limit})`}
</Text>
</View>

<View style={styles.twoColumn}>

{items.map(item=>{

const isSelected = selected[title]?.includes(item);

return(

<TouchableOpacity
key={item}
style={[styles.itemRow,styles.columnItem]}
onPress={()=>toggleItem(title,item)}
>

<Text style={styles.itemText}>{item}</Text>

<Ionicons
name={isSelected?"checkbox":"square-outline"}
size={18}
/>

</TouchableOpacity>

);

})}

</View>

</View>

);

};

/* PROCEED */

const handleProceed = ()=>{

if(custom==="true"){

router.replace({
pathname:"/mealSummary",
params:{
...params,
customItems:JSON.stringify(selected),
price:calculateCustomPrice(),
totalGuests:
Number(params.vegPlates || 0) + Number(params.nonVegPlates || 0)
}
});

return;

}

if(step==="veg"){

router.replace({
pathname:"/mealItemSelection",
params:{
...params,
step:"nonveg",
vegItems:JSON.stringify(selected)
}
});

}else{

router.replace({
pathname:"/mealSummary",
params:{
...params,
vegItems:params.vegItems,
nonVegItems:JSON.stringify(selected)
}
});

}

};

return(

<View style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

<Text style={styles.title}>

{custom==="true"
? "Custom Menu Selection"
: step==="veg"
? "Veg Menu Selection"
: "Non-Veg Menu Selection"}

</Text>

{custom==="true" && (

<>
<Text style={styles.price}>
₹ {calculateCustomPrice()} per plate
</Text>

<Text style={{textAlign:"center"}}>
Items Selected: {itemCount}
</Text>
</>

)}

{Object.keys(menuData).map(section =>
renderSection(section,menuData[section])
)}

<View style={styles.accomp}>
<Text>
Curd, Rasam, Fryums, Papadam, Pickle, Salad
</Text>
</View>

<TouchableOpacity
style={[
styles.proceedButton,
!allSelected && {opacity:0.5}
]}
disabled={!allSelected}
onPress={handleProceed}
>

<Text style={styles.proceedText}>
Proceed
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
backgroundColor:"#F8F2E6",
paddingHorizontal:20
},

title:{
marginTop:50,
fontSize:22,
fontWeight:"bold",
textAlign:"center"
},

price:{
textAlign:"center",
fontSize:18,
marginVertical:10
},

section:{
marginTop:25
},

sectionHeader:{
backgroundColor:"#F4C542",
alignSelf:"center",
paddingHorizontal:15,
paddingVertical:5,
borderRadius:6,
marginBottom:15
},

sectionTitle:{
fontWeight:"600"
},

itemRow:{
flexDirection:"row",
justifyContent:"space-between",
paddingVertical:8,
borderBottomWidth:0.5,
borderColor:"#ccc"
},

twoColumn:{
flexDirection:"row",
flexWrap:"wrap",
justifyContent:"space-between"
},

columnItem:{
width:"48%"
},

itemText:{
fontSize:13
},

accomp:{
marginTop:25,
alignItems:"center"
},

proceedButton:{
backgroundColor:"#F4C542",
marginTop:25,
padding:15,
borderRadius:10,
alignItems:"center"
},

proceedText:{
fontWeight:"bold",
fontSize:16
}

});