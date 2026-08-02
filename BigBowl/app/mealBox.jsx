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

export default function MealBox(){

const router = useRouter();
const params = useLocalSearchParams();

const [date,setDate] = useState(new Date());
const [showDate,setShowDate] = useState(false);

const [timeSlot,setTimeSlot] = useState("06:00 AM");
const [eventType,setEventType] = useState("House Party");
const [mealType,setMealType] = useState("Lunch");

const [totalGuests,setTotalGuests] = useState(50);
const [veg,setVeg] = useState(25);
const [nonVeg,setNonVeg] = useState(25);

const [addresses,setAddresses] = useState([]);
const [selectedAddressId,setSelectedAddressId] = useState(null);

/* VALIDATION */

const isGuestValid = veg + nonVeg === totalGuests;

/* TIME GENERATOR */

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

<SafeAreaView style={{flex:1}}>

<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:40}}
>

<LinearGradient
colors={["#F7B500","#FFD95A"]}
style={styles.header}
>

<Text style={styles.headerTitle}>
Meal Box Details
</Text>

</LinearGradient>

{/* EVENT DETAILS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Event Details
</Text>

<TouchableOpacity
style={styles.field}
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
onChange={(e,d)=>{
setShowDate(false);
if(d) setDate(d);
}}
/>

)}

<View style={styles.field}>

<Text>Time Slot</Text>

<Picker
selectedValue={timeSlot}
style={{width:width*0.35}}
onValueChange={setTimeSlot}
>

{timeSlots.map(slot=>(
<Picker.Item key={slot} label={slot} value={slot}/>
))}

</Picker>

</View>

<View style={styles.field}>

<Text>Event Type</Text>

<Picker
selectedValue={eventType}
style={{width:width*0.35}}
onValueChange={setEventType}
>

<Picker.Item label="House Party" value="House Party"/>
<Picker.Item label="Birthday" value="Birthday"/>
<Picker.Item label="Office Lunch" value="Office Lunch"/>

</Picker>

</View>

<View style={styles.field}>

<Text>Meal Type</Text>

<Picker
selectedValue={mealType}
style={{width:width*0.35}}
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
onValueChange={setSelectedAddressId}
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
Guests
</Text>

<View style={styles.field}>
<Text>Total Guests</Text>

<TextInput
value={String(totalGuests)}
keyboardType="numeric"
onChangeText={(t)=>setTotalGuests(Number(t))}
style={styles.input}
/>

</View>

<View style={styles.field}>
<Text>Veg Boxes</Text>

<TextInput
value={String(veg)}
keyboardType="numeric"
onChangeText={(t)=>setVeg(Number(t))}
style={styles.input}
/>

</View>

<View style={styles.field}>
<Text>Non-Veg Boxes</Text>

<TextInput
value={String(nonVeg)}
keyboardType="numeric"
onChangeText={(t)=>setNonVeg(Number(t))}
style={styles.input}
/>

</View>

{!isGuestValid && (
<Text style={styles.warning}>
⚠ Veg + NonVeg must equal Total Guests
</Text>
)}

</View>

{/* CONTINUE */}

<TouchableOpacity
style={[
styles.button,
(!isGuestValid || !selectedAddressId) && {opacity:0.5}
]}
disabled={!isGuestValid || !selectedAddressId}

onPress={()=>{

const address =
addresses.find(a=>a.id===selectedAddressId);

router.push({

pathname:"/mealMenu",

params:{
...params,
eventDate:date.toISOString(),
eventTime:timeSlot,
eventType,
mealType,
vegPlates:veg,
nonVegPlates:nonVeg,
deliveryAddress:address?.full_address
}

});

}}

>

<Text style={styles.buttonText}>
Continue
</Text>

</TouchableOpacity>

</ScrollView>

</TouchableWithoutFeedback>

</KeyboardAvoidingView>

</SafeAreaView>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F4F4F6"
},

header:{
paddingTop:70,
paddingBottom:25
},

headerTitle:{
textAlign:"center",
fontSize:22,
fontWeight:"bold"
},

card:{
backgroundColor:"#fff",
margin:15,
padding:15,
borderRadius:15
},

sectionTitle:{
fontWeight:"bold",
marginBottom:10
},

field:{
backgroundColor:"#f0f0f0",
padding:15,
borderRadius:10,
marginBottom:10,
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center"
},

input:{
borderWidth:1,
borderRadius:8,
width:70,
textAlign:"center"
},

warning:{
color:"red",
fontSize:12
},

button:{
backgroundColor:"#F7B500",
marginHorizontal:width*0.15,
padding:15,
borderRadius:30,
alignItems:"center"
},

buttonText:{
color:"#fff",
fontWeight:"bold"
}

});