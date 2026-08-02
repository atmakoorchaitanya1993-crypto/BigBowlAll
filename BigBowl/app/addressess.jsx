import { Picker } from "@react-native-picker/picker";
import * as Location from "expo-location";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { supabase } from "../lib/supabase";

const { width } = Dimensions.get("window");

export default function Addresses() {

const { phone } = useLocalSearchParams();

const [addresses, setAddresses] = useState([]);
const [editingId, setEditingId] = useState(null);

const [form, setForm] = useState({
full_address: "",
mobile: "",
pincode: "",
city: "Hyderabad",
state: "Telangana",
latitude: null,
longitude: null,
});

const [region, setRegion] = useState(null);

useEffect(() => {
if (phone) fetchAddresses();
}, [phone]);

const fetchAddresses = async () => {

const { data } = await supabase
.from("addresses")
.select("*")
.eq("user_phone", phone);

if (data) setAddresses(data);

};

const handleMapPress = (e) => {

const { latitude, longitude } = e.nativeEvent.coordinate;

setForm({ ...form, latitude, longitude });

};

const getCurrentLocation = async () => {

let { status } = await Location.requestForegroundPermissionsAsync();

if (status !== "granted") {
Alert.alert("Permission denied");
return;
}

let location = await Location.getCurrentPositionAsync({});

setRegion({
latitude: location.coords.latitude,
longitude: location.coords.longitude,
latitudeDelta: 0.01,
longitudeDelta: 0.01,
});

};

const handleSave = async () => {

if (!form.full_address || !form.mobile) {
Alert.alert("Fill all required fields");
return;
}

if (editingId) {

await supabase
.from("addresses")
.update(form)
.eq("id", editingId);

} else {

await supabase
.from("addresses")
.insert([{ ...form, user_phone: phone }]);

}

setEditingId(null);

setForm({
full_address: "",
mobile: "",
pincode: "",
city: "Hyderabad",
state: "Telangana",
latitude: null,
longitude: null,
});

fetchAddresses();

};

const handleEdit = (item) => {

setEditingId(item.id);

setForm({
full_address: item.full_address || "",
mobile: item.mobile || "",
pincode: item.pincode || "",
city: item.city || "Hyderabad",
state: item.state || "Telangana",
latitude: item.latitude || null,
longitude: item.longitude || null,
});

setRegion({
latitude: Number(item.latitude) || 17.3850,
longitude: Number(item.longitude) || 78.4867,
latitudeDelta: 0.01,
longitudeDelta: 0.01,
});

};

const handleDelete = async (id) => {

await supabase
.from("addresses")
.delete()
.eq("id", id);

fetchAddresses();

};

return (

<SafeAreaView style={styles.safe}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:40}}
style={styles.container}
>

<Text style={styles.title}>My Addresses</Text>

{/* ADDRESS LIST */}

{addresses.map((item) => (

<View key={item.id} style={styles.card}>

<Text style={styles.address}>{item.full_address}</Text>

<Text>{item.city}, {item.state}</Text>

<Text>Pincode: {item.pincode}</Text>

<Text>Mobile: {item.mobile}</Text>

<View style={styles.buttonRow}>

<TouchableOpacity
style={styles.editBtn}
onPress={() => handleEdit(item)}
>
<Text style={styles.btnText}>Edit</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.deleteBtn}
onPress={() => handleDelete(item.id)}
>
<Text style={styles.btnText}>Delete</Text>
</TouchableOpacity>

</View>

</View>

))}

{/* FORM */}

<View style={styles.form}>

<Text style={styles.formHeading}>
{editingId ? "Edit Address" : "Add Address"}
</Text>

<TextInput
placeholder="Full Address"
style={styles.input}
value={form.full_address}
onChangeText={(t) =>
setForm({ ...form, full_address: t })
}
/>

<TextInput
placeholder="Mobile"
style={styles.input}
keyboardType="numeric"
value={form.mobile}
onChangeText={(t) =>
setForm({ ...form, mobile: t })
}
/>

<TextInput
placeholder="Pincode"
style={styles.input}
keyboardType="numeric"
value={form.pincode}
onChangeText={(t) =>
setForm({ ...form, pincode: t })
}
/>

<Picker
selectedValue={form.city}
onValueChange={(val) =>
setForm({ ...form, city: val })
}
>
<Picker.Item label="Hyderabad" value="Hyderabad" />
<Picker.Item label="Bangalore" value="Bangalore" />
<Picker.Item label="Chennai" value="Chennai" />
</Picker>

<Picker
selectedValue={form.state}
onValueChange={(val) =>
setForm({ ...form, state: val })
}
>
<Picker.Item label="Telangana" value="Telangana" />
<Picker.Item label="Karnataka" value="Karnataka" />
<Picker.Item label="Tamil Nadu" value="Tamil Nadu" />
</Picker>

<TouchableOpacity
style={styles.locBtn}
onPress={getCurrentLocation}
>
<Text style={styles.btnText}>
Use Current Location
</Text>
</TouchableOpacity>

{region && (

<MapView
style={styles.map}
region={region}
onPress={handleMapPress}
>

{form.latitude && form.longitude && (
<Marker
coordinate={{
latitude: Number(form.latitude),
longitude: Number(form.longitude),
}}
/>

)}

</MapView>

)}

<TouchableOpacity
style={styles.saveBtn}
onPress={handleSave}
>

<Text style={styles.btnText}>
{editingId ? "Update Address" : "Save Address"}
</Text>

</TouchableOpacity>

</View>

</ScrollView>

</SafeAreaView>

);

}

const styles = StyleSheet.create({

safe:{
flex:1,
backgroundColor:"#F4F4F6"
},

container:{
paddingHorizontal:width*0.05
},

title:{
fontSize:22,
textAlign:"center",
fontWeight:"bold",
marginTop:80,
marginBottom:20
},

card:{
backgroundColor:"#fff",
padding:15,
borderRadius:12,
marginBottom:15
},

address:{
fontWeight:"bold"
},

buttonRow:{
flexDirection:"row",
marginTop:10
},

editBtn:{
backgroundColor:"#1976D2",
padding:10,
borderRadius:8,
marginRight:10
},

deleteBtn:{
backgroundColor:"#D32F2F",
padding:10,
borderRadius:8
},

btnText:{
color:"#fff",
fontWeight:"bold"
},

form:{
backgroundColor:"#fff",
padding:15,
borderRadius:12,
marginTop:20
},

formHeading:{
fontSize:18,
fontWeight:"bold",
textAlign:"center",
marginBottom:15,
color:"#1A237E"
},

input:{
borderWidth:1,
borderColor:"#ddd",
borderRadius:8,
padding:12,
marginBottom:10
},

locBtn:{
backgroundColor:"#388E3C",
padding:12,
alignItems:"center",
borderRadius:8,
marginBottom:10
},

map:{
height:200,
width:"100%",
marginVertical:10
},

saveBtn:{
backgroundColor:"#F7B500",
padding:16,
alignItems:"center",
borderRadius:30
}

});