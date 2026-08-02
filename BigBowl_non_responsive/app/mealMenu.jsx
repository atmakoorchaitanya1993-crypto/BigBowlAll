import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

export default function MealMenu(){

const router = useRouter();
const params = useLocalSearchParams();

const [selectedVeg,setSelectedVeg] = useState(null);
const [selectedNonVeg,setSelectedNonVeg] = useState(null);

const vegPrices = {
Silver:130,
Gold:190,
Premium:260
};

const nonVegPrices = {
Silver:170,
Gold:240,
Premium:310
};

const renderRow = (label,value)=>(
<View style={styles.rowLine}>
<Text style={styles.rowLabel}>{label}</Text>
<Text style={styles.rowValue}>{value}</Text>
</View>
);

const renderCard = (data,selected,setSelected)=>{

const isSelected = selected===data.id;

return(

<View style={[styles.card,isSelected && styles.selectedCard]}>

<LinearGradient
colors={
data.name==="Silver"
? ["#E5E5E5","#C0C0C0"]
: data.name==="Gold"
? ["#FFD700","#FFC107"]
: ["#E0B084","#C48A5A"]
}
style={styles.ribbon}
>

<Text style={styles.ribbonText}>{data.name}</Text>

</LinearGradient>

<Text style={styles.price}>
₹{data.price} per plate
</Text>

{renderRow("Starter",data.starter)}
{renderRow("Main Course",data.main)}
{renderRow("Breads",data.breads)}
{renderRow("Rice",data.rice)}
{renderRow("Dessert",data.dessert)}
{renderRow("Accompaniments",data.accomp)}
{renderRow("Total Items",data.total)}

<TouchableOpacity
style={styles.selectBtn}
onPress={()=>setSelected(data.id)}
>

<Text style={styles.selectText}>
{isSelected ? "Selected" : "Select Package"}
</Text>

</TouchableOpacity>

</View>

);

};

const vegData = [

{ id:"Silver", name:"Silver", price:130, starter:1, main:2, breads:1, rice:1, dessert:1, accomp:6, total:12 },

{ id:"Gold", name:"Gold", price:190, starter:2, main:3, breads:2, rice:1, dessert:1, accomp:6, total:15 },

{ id:"Premium", name:"Premium", price:260, starter:3, main:4, breads:2, rice:2, dessert:2, accomp:6, total:19 }

];

const nonVegData = [

{ id:"Silver", name:"Silver", price:170, starter:1, main:2, breads:1, rice:1, dessert:1, accomp:6, total:12 },

{ id:"Gold", name:"Gold", price:240, starter:2, main:3, breads:2, rice:1, dessert:1, accomp:6, total:15 },

{ id:"Premium", name:"Premium", price:310, starter:3, main:4, breads:2, rice:2, dessert:2, accomp:6, total:19 }

];

return(

<View style={styles.container}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:50}}
>

<View style={{height:60}}/>

<Text style={styles.mainHeading}>
Meal Packages
</Text>

<Text style={styles.sectionTitle}>
🥗 Vegetarian Packages
</Text>

<View style={styles.row}>
{vegData.map(item=>renderCard(item,selectedVeg,setSelectedVeg))}
</View>

<Text style={styles.sectionTitle}>
🍗 Non-Veg Packages
</Text>

<View style={styles.row}>
{nonVegData.map(item=>renderCard(item,selectedNonVeg,setSelectedNonVeg))}
</View>

{/* CUSTOM BOX */}

<TouchableOpacity
style={styles.customBtn}
onPress={()=>router.push({
pathname:"/mealItemSelection",
params:{
...params,
custom:true,
vegPlates:params.vegPlates,
nonVegPlates:params.nonVegPlates
}
})}
>

<Text style={{fontWeight:"bold"}}>
Custom Meal Box
</Text>

</TouchableOpacity>

{/* CONTINUE */}

<TouchableOpacity
style={[
styles.continueBtn,
(!selectedVeg || !selectedNonVeg) && {opacity:0.5}
]}

disabled={!selectedVeg || !selectedNonVeg}

onPress={()=>router.push({

pathname:"/mealItemSelection",

params:{
...params,

vegPackage:selectedVeg,
nonVegPackage:selectedNonVeg,

vegPrice:vegPrices[selectedVeg],
nonVegPrice:nonVegPrices[selectedNonVeg],

vegPlates:params.vegPlates,
nonVegPlates:params.nonVegPlates
}

})}

>

<Text style={styles.continueText}>
Continue
</Text>

</TouchableOpacity>

</ScrollView>

</View>

);

}

const styles = StyleSheet.create({

container:{ flex:1, backgroundColor:"#F5F5F5" },

mainHeading:{
fontSize:22,
fontWeight:"bold",
textAlign:"center",
marginBottom:15
},

sectionTitle:{
fontSize:18,
fontWeight:"bold",
textAlign:"center",
marginVertical:15
},

row:{
flexDirection:"row",
justifyContent:"space-around",
marginBottom:25
},

card:{
width:150,
backgroundColor:"#fff",
borderRadius:15,
padding:10,
elevation:3
},

selectedCard:{
borderWidth:2,
borderColor:"#F7B500"
},

ribbon:{
paddingVertical:6,
borderRadius:10,
alignItems:"center",
marginBottom:8
},

ribbonText:{
fontWeight:"bold"
},

price:{
fontWeight:"bold",
marginBottom:10,
textAlign:"center"
},

rowLine:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:2
},

rowLabel:{
fontSize:11
},

rowValue:{
fontSize:11,
fontWeight:"600"
},

selectBtn:{
backgroundColor:"#FFD700",
padding:6,
borderRadius:20,
alignItems:"center",
marginTop:8
},

selectText:{
fontWeight:"600"
},

customBtn:{
backgroundColor:"#fff",
padding:18,
borderRadius:15,
marginHorizontal:20,
marginTop:15,
alignItems:"center",
elevation:2
},

continueBtn:{
backgroundColor:"#F7B500",
marginHorizontal:60,
padding:15,
borderRadius:30,
alignItems:"center",
marginTop:25
},

continueText:{
color:"#fff",
fontWeight:"bold",
fontSize:16
}

});