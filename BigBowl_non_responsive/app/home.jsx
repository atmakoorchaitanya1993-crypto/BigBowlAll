import { useEffect, useRef, useState } from "react";
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function Home() {

const router = useRouter();
const { phone } = useLocalSearchParams();

const [name,setName] = useState("User");
const [showMenu,setShowMenu] = useState(false);

const scrollRef = useRef(null);
const scrollIndex = useRef(0);

const reviews = [
{
name:"Sara",
service:"Party Box",
text:"Our guests loved the snack box. Beautiful packaging and the dips were amazing."
},
{
name:"Rahul",
service:"Catering",
text:"Food quality was excellent and service was very professional."
},
{
name:"Ananya",
service:"Meal Box",
text:"Perfect portion sizes and great taste. Everyone enjoyed the food."
},
{
name:"Vikram",
service:"Snack Box",
text:"Great variety of snacks and very fresh. Will definitely order again."
}
];

useEffect(()=>{

const interval = setInterval(()=>{

scrollIndex.current += 1;

if(scrollIndex.current > 2){
scrollIndex.current = 0;
}

scrollRef.current?.scrollTo({
x: scrollIndex.current * (width * 0.85 + 15),
animated:true
});

},2000);

return ()=>clearInterval(interval);

},[]);

useEffect(()=>{

const fetchUser = async ()=>{

if(!phone) return;

const { data } = await supabase
.from("users")
.select("name")
.eq("phone",phone)
.maybeSingle();

if(data?.name){
setName(data.name);
}

};

fetchUser();

},[phone]);

return(

<View style={styles.container}>

<View style={styles.headerWrapper}>

<SafeAreaView style={styles.safeHeader}>

<View style={styles.header}>

<Text style={styles.welcome}>
{"Welcome,\n" + name}
</Text>

<Text style={styles.logo}>
<Text style={{color:"#fff"}}>big</Text>
<Text style={{color:"#1A237E"}}>bowl</Text>
</Text>

<View style={{flexDirection:"row",alignItems:"center"}}>





<TouchableOpacity onPress={()=>setShowMenu(!showMenu)}>
<Ionicons name="person-circle-outline" size={30} color="#1A237E"/>
</TouchableOpacity>

</View>

</View>

</SafeAreaView>

{showMenu && (

<View style={styles.dropdown}>

<TouchableOpacity
style={styles.menuItem}
onPress={()=>{setShowMenu(false);router.push({pathname:"/profile",params:{phone}});}}
>
<Text>Profile</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.menuItem}
onPress={()=>{setShowMenu(false);router.push({pathname:"/orders",params:{phone}});}}
>
<Text>Orders</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.menuItem}
onPress={()=>{setShowMenu(false);router.push({pathname:"/addressess",params:{phone}});}}
>
<Text>Addresses</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.menuItem}
onPress={()=>{setShowMenu(false);router.replace("/login");}}
>
<Text style={{color:"red"}}>Logout</Text>
</TouchableOpacity>

</View>

)}

</View>

<ScrollView showsVerticalScrollIndicator={false}>

<ScrollView
horizontal
ref={scrollRef}
showsHorizontalScrollIndicator={false}
style={{marginVertical:15}}
pagingEnabled
>

<Image source={require("../assets/banner1.jpg")} style={styles.banner}/>
<Image source={require("../assets/banner2.jpg")} style={styles.banner}/>
<Image source={require("../assets/banner3.jpg")} style={styles.banner}/>

</ScrollView>

<View style={styles.cardGrid}>

<TouchableOpacity
style={styles.card}
onPress={()=>router.push({pathname:"/catering",params:{phone}})}
>
<Image source={require("../assets/food.jpg")} style={styles.cardImage}/>
<Text style={styles.cardTitle}>Catering</Text>
<Text style={styles.cardSubtitle}>Large gatherings & events</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.card}
onPress={()=>router.push({pathname:"/partyBox",params:{phone}})}
>
<Image source={require("../assets/party.jpg")} style={styles.cardImage}/>
<Text style={styles.cardTitle}>Party Box</Text>
<Text style={styles.cardSubtitle}>Small group celebrations</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.card}
onPress={()=>router.push({pathname:"/mealBox",params:{phone}})}
>
<Image source={require("../assets/meal.jpg")} style={styles.cardImage}/>
<Text style={styles.cardTitle}>Meal Box</Text>
<Text style={styles.cardSubtitle}>Balanced corporate meals</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.card}
onPress={()=>router.push({pathname:"/snacksBox",params:{phone}})}
>
<Image source={require("../assets/snacks.jpg")} style={styles.cardImage}/>
<Text style={styles.cardTitle}>Snacks Box</Text>
<Text style={styles.cardSubtitle}>Snacks for the day</Text>
</TouchableOpacity>

</View>

<View style={styles.section}>
<Text style={styles.sectionTitle}>Occasions We Cater</Text>

<ScrollView horizontal showsHorizontalScrollIndicator={false}>
{renderOccasion("Wedding",require("../assets/wedding.jpg"))}
{renderOccasion("Birthday",require("../assets/birthday.jpg"))}
{renderOccasion("Corporate",require("../assets/corporate.jpg"))}
</ScrollView>
</View>

{/* CUSTOMER REVIEWS */}

<View style={{ marginTop: 20 }}>

<Text style={{
fontSize:20,
fontWeight:"bold",
marginLeft:15,
marginBottom:10
}}>
Customer Reviews
</Text>

<ScrollView
horizontal
showsHorizontalScrollIndicator={false}
contentContainerStyle={{ paddingHorizontal: 10 }}
>

{reviews.map((review, index) => (

<View key={index} style={styles.reviewCard}>

<View style={styles.reviewHeader}>

<View style={styles.avatar}>
<Text style={{ fontWeight:"bold" }}>
{review.name.charAt(0)}
</Text>
</View>

<View>
<Text style={{ fontWeight:"bold" }}>
{review.name}
</Text>

<Text style={{ color:"#F7B500" }}>
{review.service}
</Text>
</View>

</View>

<Text style={{ marginVertical:10 }}>
{review.text}
</Text>

<View style={{ flexDirection:"row" }}>
{Array(5).fill().map((_,i)=>(
<Ionicons key={i} name="star" size={20} color="#F7B500"/>
))}
</View>

</View>

))}

</ScrollView>

</View>

<View style={{height:10}}/>

</ScrollView>

</View>

);

}

function renderOccasion(title,image){

return(

<View style={styles.occasionCard}>

<Image source={image} style={styles.occasionImage}/>

<Text style={{fontWeight:"600",marginTop:8}}>
{title}
</Text>

</View>

);

}

const styles = StyleSheet.create({

container:{flex:1,backgroundColor:"#F4F4F6"},

safeHeader:{backgroundColor:"#F7B500",paddingBottom:5},

header:{
height:40,
backgroundColor:"#F7B500",
flexDirection:"row",
alignItems:"center",
justifyContent:"space-between",
paddingHorizontal:20
},

welcome:{
fontSize:14,
fontWeight:"500",
color:"#1A237E",
width:100
},

logo:{
position:"absolute",
left:"52%",
transform:[{translateX:-45}],
fontSize:30,
fontWeight:"bold"
},

cartButton:{
marginRight:12
},

banner:{
width:width*0.85,
height:180,
borderRadius:20,
marginLeft:15
},

cardGrid:{
flexDirection:"row",
flexWrap:"wrap",
justifyContent:"space-between",
paddingHorizontal:15
},

card:{
width:width*0.45,
backgroundColor:"#fff",
borderRadius:15,
padding:10,
marginBottom:15
},

cardImage:{
width:"100%",
height:100,
borderRadius:12
},

cardTitle:{fontWeight:"600",marginTop:8},

cardSubtitle:{fontSize:12,color:"#777"},

section:{marginTop:10,paddingHorizontal:15},

sectionTitle:{fontSize:20,fontWeight:"bold",marginBottom:10},

occasionCard:{
width:width*0.4,
backgroundColor:"#fff",
borderRadius:15,
padding:10,
marginRight:15,
alignItems:"center"
},

occasionImage:{width:"100%",height:120,borderRadius:12},

reviewCard:{
backgroundColor:"#fff",
marginRight:15,
padding:20,
borderRadius:20,
width: width * 0.75,
shadowColor:"#000",
shadowOpacity:0.1,
shadowRadius:5,
elevation:3
},

reviewHeader:{flexDirection:"row",alignItems:"center"},

avatar:{
width:40,
height:40,
borderRadius:20,
backgroundColor:"#FFD95A",
justifyContent:"center",
alignItems:"center",
marginRight:10
},

headerWrapper:{position:"relative",zIndex:1000},

dropdown:{
position:"absolute",
top:80,
right:20,
backgroundColor:"#fff",
borderRadius:12,
width:170,
elevation:20,
zIndex:2000,
paddingVertical:8
},

menuItem:{
paddingVertical:12,
paddingHorizontal:15,
borderBottomWidth:0.5,
borderColor:"#eee"
}

});