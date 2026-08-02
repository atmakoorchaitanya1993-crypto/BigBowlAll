import { useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function SnacksBox(){

const router = useRouter();
const params = useLocalSearchParams();

const [date,setDate] = useState(new Date());
const [showDate,setShowDate] = useState(false);
const [timeSlot,setTimeSlot] = useState("06:00 AM");

// ✅ TOTAL INPUT (NEW)
const [totalBoxes,setTotalBoxes] = useState(50);

// ✅ SPLIT
const [vegBoxes,setVegBoxes] = useState(25);
const [nonVegBoxes,setNonVegBoxes] = useState(25);

const [addresses,setAddresses] = useState([]);
const [selectedAddressId,setSelectedAddressId] = useState(null);

/* FETCH ADDRESS */
useEffect(()=>{
const fetchAddresses = async()=>{
if(!params.phone) return;

const { data } = await supabase
.from("addresses")
.select("*")
.eq("user_phone",params.phone);

if(data){
setAddresses(data);
if(data.length>0){
setSelectedAddressId(data[0].id);
}
}
};
fetchAddresses();
},[]);

/* 🔥 TOTAL CHANGE */
function handleTotalChange(val){
const t = Number(val || 0);
setTotalBoxes(t);

// auto split
const half = Math.floor(t/2);
setVegBoxes(half);
setNonVegBoxes(t - half);
}

/* 🔥 VEG CHANGE */
function handleVegChange(val){
const v = Number(val || 0);

if(v > totalBoxes) return;

setVegBoxes(v);
setNonVegBoxes(totalBoxes - v);
}

/* 🔥 NONVEG CHANGE */
function handleNonVegChange(val){
const v = Number(val || 0);

if(v > totalBoxes) return;

setNonVegBoxes(v);
setVegBoxes(totalBoxes - v);
}

return(

<SafeAreaView style={{flex:1,backgroundColor:"#F5F5F5"}}>

<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>

<ScrollView contentContainerStyle={{paddingBottom:40}}>

<LinearGradient colors={["#F7B500","#FFD95A"]} style={styles.header}>
<Text style={styles.headerTitle}>Snack Box Details</Text>
</LinearGradient>

{/* EVENT */}
<View style={styles.card}>

<Text style={styles.sectionTitle}>Event Details</Text>

<TouchableOpacity style={styles.row} onPress={()=>setShowDate(true)}>
<Text>Select Date</Text>
<Text>{date.toDateString()}</Text>
</TouchableOpacity>

{showDate && (
<DateTimePicker
value={date}
mode="date"
minimumDate={new Date()}
onChange={(e,d)=>{
setShowDate(false);
if(d) setDate(d);
}}
/>
)}

<View style={styles.row}>
<Text>Time Slot</Text>

<Picker selectedValue={timeSlot} style={styles.picker} onValueChange={setTimeSlot}>
{[...Array(18)].map((_,i)=>{
const h = i+6;
const hour = h%12===0?12:h%12;
const ampm = h<12?"AM":"PM";
const val = `${hour.toString().padStart(2,"0")}:00 ${ampm}`;
return <Picker.Item key={val} label={val} value={val}/>
})}
</Picker>

</View>

</View>

{/* ADDRESS */}
<View style={styles.card}>
<Text style={styles.sectionTitle}>Select Delivery Address</Text>

<Picker selectedValue={selectedAddressId} onValueChange={setSelectedAddressId}>
{addresses.map(a=>(
<Picker.Item key={a.id} label={`${a.full_address}`} value={a.id}/>
))}
</Picker>
</View>

{/* BOXES */}
<View style={styles.card}>

<Text style={styles.sectionTitle}>Snack Boxes</Text>

{/* ✅ TOTAL INPUT */}
{renderInput("Total Boxes", totalBoxes, handleTotalChange)}

{/* SPLIT */}
{renderInput("Veg Boxes", vegBoxes, handleVegChange)}
{renderInput("Non-Veg Boxes", nonVegBoxes, handleNonVegChange)}

</View>

{/* CONTINUE */}
<TouchableOpacity
style={[
styles.continueButton,
(!selectedAddressId || totalBoxes <= 0) && {opacity:0.5}
]}
disabled={!selectedAddressId || totalBoxes <= 0}
onPress={()=>{

const selectedAddress =
addresses.find(a=>a.id===selectedAddressId);

router.push({
pathname:"/snackPackage",
params:{
...params,
eventDate:date.toISOString(),
eventTime:timeSlot,

vegBoxes,
nonVegBoxes,

deliveryAddress:selectedAddress?.full_address
}
});

}}
>

<Text style={styles.continueText}>Continue</Text>

</TouchableOpacity>

</ScrollView>

</TouchableWithoutFeedback>

</KeyboardAvoidingView>

</SafeAreaView>
);
}

function renderInput(label,value,onChange){
return(
<View style={styles.row}>
<Text>{label}</Text>
<TextInput
keyboardType="numeric"
value={String(value)}
onChangeText={onChange}
style={styles.guestInput}
/>
</View>
);
}

const styles = StyleSheet.create({
header:{paddingTop:80,paddingBottom:20,borderBottomLeftRadius:25,borderBottomRightRadius:25},
headerTitle:{fontSize:22,fontWeight:"bold",textAlign:"center"},
card:{backgroundColor:"#fff",margin:15,padding:15,borderRadius:15,elevation:2},
sectionTitle:{fontWeight:"600",marginBottom:10},
row:{backgroundColor:"#F0F0F0",padding:12,borderRadius:10,marginBottom:10,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
picker:{width:width*0.4},
guestInput:{backgroundColor:"#fff",paddingHorizontal:10,borderRadius:8,borderWidth:1,width:80,textAlign:"center"},
continueButton:{backgroundColor:"#F7B500",marginHorizontal:width*0.2,padding:16,borderRadius:30,alignItems:"center"},
continueText:{color:"#fff",fontWeight:"bold",fontSize:16}
});