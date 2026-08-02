import React,{useState} from "react";
import {
View,
Text,
StyleSheet,
ScrollView,
TouchableOpacity,
Alert
} from "react-native";

import { useRouter,useLocalSearchParams } from "expo-router";

export default function SnackPackages(){

const router = useRouter();
const params = useLocalSearchParams();

const [selected,setSelected] = useState(null);

const renderCard=(name,price,items)=>(
<View style={[
styles.card,
selected===name && styles.selected
]}>

<Text style={styles.title}>{name}</Text>

<Text style={styles.price}>
₹ {price} per box
</Text>

<Text style={styles.items}>{items}</Text>

<TouchableOpacity
style={styles.selectBtn}
onPress={()=>setSelected(name)}

>

<Text style={{fontWeight:"bold"}}>
{selected===name?"Selected":"Select Package"} </Text>

</TouchableOpacity>

</View>
);

const handleContinue=()=>{

if(!selected){
Alert.alert("Select a package");
return;
}

router.push({
pathname:"/snackItemSelection",
params:{
...params,
menu:selected.toLowerCase()
}
});

};

return(

<ScrollView style={styles.container}>

<Text style={styles.header}>Snack Box Packages</Text>

<View style={styles.row}>

{renderCard(
"Veg",
150,
"5 Veg Snacks + Beverage"
)}

{renderCard(
"NonVeg",
200,
"8 Mixed Snacks + Beverage"
)}

</View>

<View style={{marginTop:20}}>

{renderCard(
"Custom",
0,
"Build your own snack box"
)}

</View>

<TouchableOpacity
style={styles.button}
onPress={handleContinue}

>

<Text style={styles.btnText}>Continue</Text>

</TouchableOpacity>

<View style={{height:50}}/>

</ScrollView>

);

}

const styles = StyleSheet.create({

container:{flex:1,backgroundColor:"#F4F4F6",padding:20},

header:{
fontSize:22,
paddingTop:70,
fontWeight:"bold",
textAlign:"center",
marginBottom:20
},

row:{
flexDirection:"row",
justifyContent:"space-between"
},

card:{
backgroundColor:"#fff",
padding:20,
borderRadius:15,
width:"48%"
},

selected:{
borderWidth:2,
borderColor:"#F4C542"
},

title:{
fontWeight:"bold",
fontSize:16
},

price:{
marginVertical:10
},

items:{
fontSize:12,
color:"#777"
},

selectBtn:{
backgroundColor:"#F4C542",
marginTop:10,
padding:10,
borderRadius:10,
alignItems:"center"
},

button:{
backgroundColor:"#F4C542",
marginTop:25,
padding:15,
borderRadius:30,
alignItems:"center"
},

btnText:{
fontWeight:"bold",
fontSize:16
}

});
