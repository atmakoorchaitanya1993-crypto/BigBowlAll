import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function PartyItemSelection(){

const router = useRouter();
const params = useLocalSearchParams();

const { vegPackage, nonVegPackage, step="veg", vegPlates, nonVegPlates } = params;

const [selected,setSelected] = useState({});

/* PACKAGE LIMITS */

const packages = {

silverveg:{ limits:{ starters:2, main:8, breads:2, rice:1, biryani:1, beverages:2, desserts:3 }},
goldveg:{ limits:{ starters:3, main:10, breads:3, rice:2, biryani:4, beverages:4, desserts:4 }},
premiumveg:{ limits:{ starters:4, main:12, breads:4, rice:3, biryani:5, beverages:5, desserts:6 }},

silvernonveg:{ limits:{ starters:3, main:8, breads:2, rice:1, biryani:1, beverages:2, desserts:3 }},
goldnonveg:{ limits:{ starters:4, main:10, breads:3, rice:2, biryani:4, beverages:4, desserts:4 }},
premiumnonveg:{ limits:{ starters:5, main:12, breads:4, rice:3, biryani:5, beverages:5, desserts:6 }}

};

const getPackageKey = ()=>{
if(step==="veg"){
return (vegPackage || "Silver").toLowerCase()+"veg";
}
return (nonVegPackage || "Silver").toLowerCase()+"nonveg";
};

const limits = packages[getPackageKey()].limits;

/* MENU DATA */

const vegMenu = {
starters:["Paneer Tikka","Veg Manchurian","Veg Spring Roll","Corn Cheese Balls","Hara Bhara Kebab","Paneer 65","Veg Seekh Kebab","Mushroom Pepper Fry","Baby Corn Fry"],
main:["Paneer Butter Masala","Palak Fry","Bendi Fry","Dal Tadka","Palak Paneer","Veg Kolhapuri","Malai Kofta","Kadai Paneer","Mixed Veg Curry","Chana Masala","Aloo Mutter","Paneer Do Pyaza","Veg Handi","Navratan Korma","Aloo Gobi"],
breads:["Butter Naan","Plain Naan","Tandoori Roti","Butter Roti","Garlic Naan","Rumali Roti","Kulcha"],
rice:["Jeera Rice","Peas Pulao","Veg Fried Rice","Steamed Rice"],
biryani:["Veg Biryani","Paneer Biryani","Mushroom Biryani","Kaju Biryani"],
beverages:["Nimbu Pani","Masala Chaas","Sweet Lassi","Mango Lassi","Cold Drink","Badam Milk"],
desserts:["Gulab Jamun","Rasgulla","Ice Cream","Rasmalai","Gajar Halwa","Milk Shake","Fruit Custard"]
};

const nonVegMenu = {
starters:["Chicken Tikka","Chicken 65","Fish Fry","Chicken Lollipop","Chicken Wings","Mutton Seekh Kebab","Prawn Fry","Chilli Chicken","Fish Fingers"],
main:["Butter Chicken","Chicken Curry","Cheese Chicken","Mutton Rogan Josh","Egg Curry","Chicken Masala","Chicken Korma","Mutton Curry","Chicken Do Pyaza","Chicken Kolhapuri","Mutton Masala","Egg Masala","Chicken Handi"],
breads:["Butter Naan","Garlic Naan","Tandoori Roti","Butter Roti","Rumali Roti","Kulcha"],
rice:["Jeera Rice","Egg Fried Rice","Chicken Fried Rice","Steamed Rice"],
biryani:["Chicken Biryani","Mutton Biryani","Egg Biryani","Prawn Biryani"],
beverages:["Nimbu Pani","Masala Chaas","Sweet Lassi","Cold Drink","Buttermilk","Badam Milk"],
desserts:["Gulab Jamun","Ice Cream","Rasmalai","Brownie","Fruit Custard","Milk Shake","Milk Kova"]
};

const menuData = step==="veg" ? vegMenu : nonVegMenu;

/* CAPITALIZE */

const formatTitle = (text)=>{
return text.charAt(0).toUpperCase()+text.slice(1);
};

/* SELECT ITEM */

const toggleItem = (section,item,limit)=>{

const current = selected[section] || [];

if(current.includes(item)){
setSelected({...selected,[section]:current.filter(i=>i!==item)});
return;
}

if(current.length>=limit){
Alert.alert("Selection Limit","You can choose only "+limit+" items");
return;
}

setSelected({...selected,[section]:[...current,item]});

};

/* SECTION WITH COUNTER */

const renderSection = (title,items,limit)=>{

const selectedCount = selected[title]?.length || 0;

return(

<View style={styles.section}>

<View style={styles.sectionHeader}>
<Text style={styles.sectionTitle}>
{formatTitle(title)} (Choose {selectedCount}/{limit})
</Text>
</View>

<View style={styles.twoColumn}>

{items.map(item=>{

const isSelected = selected[title]?.includes(item);

return(

<TouchableOpacity
key={item}
style={[styles.itemRow,styles.columnItem]}
onPress={()=>toggleItem(title,item,limit)}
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

/* CHECK COMPLETE */

const allSelected = Object.keys(limits).every(section=>{
return (selected[section]?.length || 0) === limits[section];
});

/* PROCEED */

const handleProceed = ()=>{

if(step==="veg"){

router.replace({
pathname:"/partyItemSelection",
params:{
vegPackage,
nonVegPackage,
vegPlates,
nonVegPlates,
step:"nonveg",
vegItems:JSON.stringify(selected)
}
});

}else{

router.replace({
pathname:"/partySummary",
params:{
vegPackage,
nonVegPackage,
vegPlates,
nonVegPlates,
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
{step==="veg"?"Veg Menu Selection":"Non-Veg Menu Selection"}
</Text>

{renderSection("starters",menuData.starters,limits.starters)}
{renderSection("main",menuData.main,limits.main)}
{renderSection("breads",menuData.breads,limits.breads)}
{renderSection("rice",menuData.rice,limits.rice)}
{renderSection("biryani",menuData.biryani,limits.biryani)}
{renderSection("beverages",menuData.beverages,limits.beverages)}
{renderSection("desserts",menuData.desserts,limits.desserts)}

<View style={styles.accomp}>
<Text>Curd, Rasam, Fryums, Papadam, Pickle, Salad</Text>
</View>

<TouchableOpacity
style={[styles.proceedButton,!allSelected && {opacity:0.5}]}
disabled={!allSelected}
onPress={handleProceed}
>

<Text style={styles.proceedText}>
{step==="veg"?"Proceed to Non-Veg":"Proceed"}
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