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

export default function SnackItemSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const { menu } = params;

/* LIMITS */

const limit =
menu==="veg" ? 5 :
menu==="nonveg" ? 8 :
999;

/* MENUS */

const vegSnacks=[
"Veg Sandwich",
"Paneer Roll",
"Veg Burger",
"French Fries",
"Veg Puff"
];

const nonVegSnacks=[
"Chicken Nuggets",
"Chicken Sandwich",
"Chicken Burger",
"Fish Fingers"
];

const beverages=[
"Cold Drink",
"Fruit Juice",
"Milkshake",
"Masala Chaas"
];

/* MENU BASED ON PACKAGE */

const snackItems =
menu==="veg"
? vegSnacks
: menu==="nonveg"
? [...vegSnacks,...nonVegSnacks]
: [...vegSnacks,...nonVegSnacks];

/* STATE */

const [selected,setSelected] = useState([]);

/* TOGGLE */

const toggle=(item)=>{

if(selected.includes(item)){
setSelected(selected.filter(i=>i!==item));
return;
}

if(menu!=="custom" && selected.length>=limit){
Alert.alert("Limit reached","You can choose only "+limit+" items");
return;
}

setSelected([...selected,item]);

};

/* PRICE CALCULATION */

const calculatePrice=()=>{

if(menu==="veg") return 150;
if(menu==="nonveg") return 200;

let price=0;

selected.forEach(i=>{

const name=i.toLowerCase();

if(name.includes("chicken")||name.includes("fish")) price+=40;
else if(
name.includes("drink")||
name.includes("juice")||
name.includes("milk")||
name.includes("chaas")
) price+=20;
else price+=25;

});

return price;

};

/* BUTTON ENABLE LOGIC */

const readyToContinue =
menu==="custom"
? selected.length>0
: selected.length===limit;

/* SECTION UI */

const renderSection=(title,items)=>(

<View style={styles.section}>

<View style={styles.sectionHeader}>
<Text style={styles.sectionTitle}>{title}</Text>
</View>

<View style={styles.grid}>

{items.map(item=>{

const checked=selected.includes(item);

return(

<TouchableOpacity
key={item}
style={styles.gridItem}
onPress={()=>toggle(item)}
>

<Text style={styles.itemText}>{item}</Text>

<Ionicons
name={checked?"checkbox":"square-outline"}
size={18}
/>

</TouchableOpacity>

);

})}

</View>

</View>

);

/* NAVIGATION */

const handleContinue=()=>{

router.push({
pathname:"/snackSummary",
params:{
...params,
menu,
items:JSON.stringify(selected),
boxPrice:calculatePrice()
}
});

};

return(

<View style={styles.container}>

<ScrollView showsVerticalScrollIndicator={false}>

<Text style={styles.title}>
{menu==="custom"
? "Custom Snack Selection"
: menu==="veg"
? "Veg Snack Selection"
: "Non-Veg Snack Selection"}
</Text>

<Text style={styles.price}>
₹ {calculatePrice()} per box
</Text>

{/* TOTAL COUNTER */}

{menu!=="custom" && (
<Text style={styles.counter}>
Choose Items ({selected.length}/{limit})
</Text>
)}

{renderSection("Snacks",snackItems)}

{renderSection("Beverages",beverages)}

<View style={styles.footer}>
<Text>Sauce & Tissue Included</Text>
</View>

<TouchableOpacity
style={[
styles.button,
!readyToContinue && {opacity:0.5}
]}
disabled={!readyToContinue}
onPress={handleContinue}
>

<Text style={styles.buttonText}>
Continue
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

counter:{
textAlign:"center",
fontSize:16,
fontWeight:"600",
marginBottom:10
},

section:{
marginTop:25
},

sectionHeader:{
backgroundColor:"#F4C542",
alignSelf:"center",
paddingHorizontal:15,
paddingVertical:6,
borderRadius:6,
marginBottom:15
},

sectionTitle:{
fontWeight:"600"
},

grid:{
flexDirection:"row",
flexWrap:"wrap",
justifyContent:"space-between"
},

gridItem:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
width:"48%",
paddingVertical:12,
borderBottomWidth:0.5,
borderColor:"#ccc"
},

itemText:{
fontSize:13
},

footer:{
marginTop:25,
alignItems:"center"
},

button:{
backgroundColor:"#F4C542",
marginTop:25,
padding:15,
borderRadius:30,
alignItems:"center"
},

buttonText:{
fontWeight:"bold",
fontSize:16
}

});