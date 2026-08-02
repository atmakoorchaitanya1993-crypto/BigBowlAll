import { useEffect, useState } from "react";
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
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

export default function PartyBox(){

const router = useRouter();
const params = useLocalSearchParams();

const [date,setDate] = useState(new Date());
const [showDate,setShowDate] = useState(false);

const [timeSlot,setTimeSlot] = useState("06:00 PM");
const [eventType,setEventType] = useState("Birthday");
const [mealType,setMealType] = useState("Dinner");

const [totalGuests,setTotalGuests] = useState(20);
const [veg,setVeg] = useState(10);
const [nonVeg,setNonVeg] = useState(10);

const [addresses,setAddresses] = useState([]);
const [selectedAddressId,setSelectedAddressId] = useState(null);

/* VALIDATION */

const isGuestValid =
veg + nonVeg === totalGuests &&
totalGuests <= 50;

/* GENERATE HOURLY TIME SLOTS */

const generateTimeSlots = () => {

const slots = [];

for(let i=6;i<=23;i++){

const hour = i % 12 === 0 ? 12 : i % 12;
const ampm = i < 12 ? "AM" : "PM";

slots.push(`${hour.toString().padStart(2,"0")}:00 ${ampm}`);

}

return slots;

};

const timeSlots = generateTimeSlots();

/* FETCH ADDRESS */

useEffect(()=>{
fetchAddresses();
},[]);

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

return(

<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:40}}
>

<LinearGradient
colors={["#F7B500","#FFD95A"]}
style={styles.header}
>

<Text style={styles.headerTitle}>
Party Box Details
</Text>

</LinearGradient>

{/* EVENT DETAILS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Event Details
</Text>

<TouchableOpacity
style={styles.row}
onPress={()=>setShowDate(true)}
>

<Text>Select Date</Text>
<Text>{date.toDateString()}</Text>

</TouchableOpacity>

{showDate && (

<DateTimePicker
value={date}
mode="date"
minimumDate={new Date()}
display="default"
onChange={(e,selected)=>{
setShowDate(false);
if(selected) setDate(selected);
}}
/>

)}

<View style={styles.row}>

<Text>Time Slot</Text>

<Picker
selectedValue={timeSlot}
style={{width:150}}
onValueChange={setTimeSlot}
>

{timeSlots.map(slot=>(
<Picker.Item key={slot} label={slot} value={slot}/>
))}

</Picker>

</View>

<View style={styles.row}>

<Text>Event Type</Text>

<Picker
selectedValue={eventType}
style={{width:150}}
onValueChange={setEventType}
>

<Picker.Item label="Birthday" value="Birthday"/>
<Picker.Item label="House Party" value="House Party"/>
<Picker.Item label="Anniversary" value="Anniversary"/>
<Picker.Item label="Corporate" value="Corporate"/>

</Picker>

</View>

<View style={styles.row}>

<Text>Meal Type</Text>

<Picker
selectedValue={mealType}
style={{width:150}}
onValueChange={setMealType}
>

<Picker.Item label="Breakfast" value="Breakfast"/>
<Picker.Item label="Lunch" value="Lunch"/>
<Picker.Item label="Dinner" value="Dinner"/>

</Picker>

</View>

</View>

{/* ADDRESS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Select Delivery Address
</Text>

<Picker
selectedValue={selectedAddressId}
onValueChange={(v)=>setSelectedAddressId(v)}
>

{addresses.map(addr=>(
<Picker.Item
key={addr.id}
label={`${addr.full_address}, ${addr.city}`}
value={addr.id}
/>
))}

</Picker>

</View>

{/* GUESTS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Guests (Maximum 50)
</Text>

<View style={styles.row}>
<Text>Total Guests</Text>

<TextInput
keyboardType="numeric"
value={String(totalGuests)}
onChangeText={(t)=>setTotalGuests(Number(t))}
style={styles.guestInput}
/>

</View>

<View style={styles.row}>
<Text>Veg Plates</Text>

<TextInput
keyboardType="numeric"
value={String(veg)}
onChangeText={(t)=>setVeg(Number(t))}
style={styles.guestInput}
/>

</View>

<View style={styles.row}>
<Text>Non-Veg Plates</Text>

<TextInput
keyboardType="numeric"
value={String(nonVeg)}
onChangeText={(t)=>setNonVeg(Number(t))}
style={styles.guestInput}
/>

</View>

{!isGuestValid && (

<Text style={styles.warning}>
⚠ Total guests must be ≤ 50 and Veg + NonVeg must equal Total
</Text>

)}

</View>

{/* CONTINUE */}

<TouchableOpacity
style={[
styles.continueButton,
(!isGuestValid || !selectedAddressId) && {opacity:0.5}
]}
disabled={!isGuestValid || !selectedAddressId}

onPress={()=>{

const selectedAddress =
addresses.find(a=>a.id===selectedAddressId);

router.push({
pathname:"/partyMenu",
params:{
...params,
eventDate:date.toISOString(),
eventTime:timeSlot,
eventType,
mealType,
totalGuests,
vegPlates:veg,
nonVegPlates:nonVeg,
deliveryAddress:selectedAddress?.full_address
}
});

}}

>

<Text style={styles.continueText}>
Continue
</Text>

</TouchableOpacity>

</ScrollView>

</TouchableWithoutFeedback>

</KeyboardAvoidingView>

);

}

const styles = StyleSheet.create({

header:{
paddingTop:70,
paddingBottom:20,
borderBottomLeftRadius:25,
borderBottomRightRadius:25
},

headerTitle:{
fontSize:22,
fontWeight:"bold",
textAlign:"center"
},

card:{
backgroundColor:"#fff",
margin:15,
padding:15,
borderRadius:15,
elevation:2
},

sectionTitle:{
fontWeight:"600",
marginBottom:10
},

row:{
backgroundColor:"#F0F0F0",
padding:12,
borderRadius:10,
marginBottom:10,
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center"
},

guestInput:{
backgroundColor:"#fff",
paddingHorizontal:10,
borderRadius:8,
borderWidth:1,
width:70,
textAlign:"center"
},

warning:{
color:"red",
marginTop:10,
fontSize:12
},

continueButton:{
backgroundColor:"#F7B500",
marginHorizontal:60,
padding:15,
borderRadius:30,
alignItems:"center"
},

continueText:{
color:"#fff",
fontWeight:"bold"
}

});