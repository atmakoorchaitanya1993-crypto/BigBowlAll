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

export default function SnacksBox(){

const router = useRouter();
const params = useLocalSearchParams();

const [date,setDate] = useState(new Date());
const [showDate,setShowDate] = useState(false);

const [timeSlot,setTimeSlot] = useState("06:00 AM");

const [totalGuests,setTotalGuests] = useState(50);

const [addresses,setAddresses] = useState([]);
const [selectedAddressId,setSelectedAddressId] = useState(null);

/* TIME SLOTS */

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

<KeyboardAvoidingView
style={{flex:1,backgroundColor:"#F5F5F5"}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>

<ScrollView
showsVerticalScrollIndicator={false}
keyboardShouldPersistTaps="handled"
contentContainerStyle={{paddingBottom:40}}
>

<LinearGradient
colors={["#F7B500","#FFD95A"]}
style={styles.header}
>

<Text style={styles.headerTitle}>
Snack Box Details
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
onChange={(event,selectedDate)=>{
setShowDate(false);
if(selectedDate) setDate(selectedDate);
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
onValueChange={(value)=>setSelectedAddressId(value)}
>

{addresses.map(addr=>(
<Picker.Item
key={addr.id}
label={`${addr.full_address}, ${addr.city}, ${addr.state}`}
value={addr.id}
/>
))}

</Picker>

)}

</View>

{/* GUESTS */}

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Total Snack Boxes
</Text>

{renderGuestInput("Total Boxes",totalGuests,setTotalGuests)}

</View>

{/* CONTINUE */}

<TouchableOpacity
style={[
styles.continueButton,
(!selectedAddressId || totalGuests<=0) && {opacity:0.5}
]}
disabled={!selectedAddressId || totalGuests<=0}

onPress={()=>{

const selectedAddress =
addresses.find(a=>a.id===selectedAddressId);

router.push({
pathname:"/snackPackage",
params:{
...params,
eventDate:date.toISOString(),
eventTime:timeSlot,
totalGuests,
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
width:80,
textAlign:"center"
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