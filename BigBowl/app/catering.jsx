import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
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
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function Catering(){

const router = useRouter();
const params = useLocalSearchParams();

const [date,setDate] = useState(new Date());
const [showDate,setShowDate] = useState(false);

const [timeSlot,setTimeSlot] = useState("12:00 AM");
const [eventType,setEventType] = useState("Wedding");
const [mealType,setMealType] = useState("Breakfast");

const [totalGuests,setTotalGuests] = useState(50);
const [veg,setVeg] = useState(25);
const [nonVeg,setNonVeg] = useState(25);

const [addresses,setAddresses] = useState([]);
const [selectedAddressId,setSelectedAddressId] = useState(null);

const isGuestValid = veg + nonVeg === totalGuests;

/* TIME SLOTS */

const generateTimeSlots = ()=>{
const slots = [];

for(let hour=6; hour<=23; hour++){

const period = hour >= 12 ? "PM" : "AM";
const formattedHour = hour % 12 === 0 ? 12 : hour % 12;

slots.push(`${formattedHour.toString().padStart(2,"0")}:00 ${period}`);

}

return slots;
};

const timeSlots = generateTimeSlots();

/* FETCH ADDRESSES */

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

return(

<SafeAreaView style={{flex:1}} edges={["left","right","bottom"]}>
<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:40}}
>

{/* HEADER */}

<LinearGradient
colors={["#F7B500","#FFD95A"]}
style={styles.header}
>

<Text style={styles.headerTitle}>
Catering Details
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
onChange={(event,selectedDate)=>{
setShowDate(false);
if(selectedDate) setDate(selectedDate);
}}
/>

)}

{/* TIME SLOT */}

<View style={styles.row}>

<Text>Time Slot</Text>

<Picker
selectedValue={timeSlot}
style={styles.picker}
onValueChange={setTimeSlot}
>

{timeSlots.map((time,index)=>(
<Picker.Item key={index} label={time} value={time}/>
))}

</Picker>

</View>

{/* EVENT TYPE */}

<View style={styles.row}>

<Text>Event Type</Text>

<Picker
selectedValue={eventType}
style={styles.picker}
onValueChange={setEventType}
>

<Picker.Item label="Wedding" value="Wedding"/>
<Picker.Item label="Birthday" value="Birthday"/>
<Picker.Item label="Corporate" value="Corporate"/>
<Picker.Item label="House Party" value="House Party"/>
<Picker.Item label="Anniversary" value="Anniversary"/>

</Picker>

</View>

{/* MEAL TYPE */}

<View style={styles.row}>

<Text>Meal Type</Text>

<Picker
selectedValue={mealType}
style={styles.picker}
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

{addresses.length===0 ? (

<Text style={{color:"red"}}>
No saved addresses found
</Text>

) : (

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

)}

</View>

{/* GUESTS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Guests
</Text>

{renderGuestInput("Total Guests",totalGuests,setTotalGuests)}
{renderGuestInput("Veg Plates",veg,setVeg)}
{renderGuestInput("Non-Veg Plates",nonVeg,setNonVeg)}

{!isGuestValid && (

<Text style={styles.warning}>
⚠ Veg + Non-Veg must equal Total Guests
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

const selectedAddress = addresses.find(
a=>a.id===selectedAddressId
);

router.push({
pathname:"/menu",
params:{
...params,
eventDate:date.toISOString(),
eventTime:timeSlot,
eventType,
mealType,
totalGuests,
vegPlates:veg,
nonVegPlates:nonVeg,
deliveryAddress:selectedAddress?.full_address,
city:selectedAddress?.city,
state:selectedAddress?.state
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

</SafeAreaView>

);

}

function renderGuestInput(label,value,setter){

return(

<View style={styles.row}>

<Text>{label}</Text>

<TextInput
keyboardType="numeric"
value={String(value)}
onChangeText={(text)=>setter(Number(text))}
style={styles.guestInput}
/>

</View>

);

}

const styles = StyleSheet.create({

header:{
paddingVertical:25,
alignItems:"center",
borderBottomLeftRadius:25,
borderBottomRightRadius:25
},

headerTitle:{
fontSize:22,
paddingTop:50,
fontWeight:"bold"
},

card:{
backgroundColor:"#fff",
marginHorizontal:15,
marginTop:15,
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

picker:{
width:width*0.4
},

guestInput:{
backgroundColor:"#fff",
paddingHorizontal:10,
borderRadius:8,
borderWidth:1,
width:width*0.18,
textAlign:"center"
},

warning:{
color:"red",
marginTop:5,
fontSize:12
},

continueButton:{
backgroundColor:"#F7B500",
marginHorizontal:width*0.2,
marginTop:15,
padding:15,
borderRadius:30,
alignItems:"center"
},

continueText:{
color:"#fff",
fontWeight:"bold"
}

});