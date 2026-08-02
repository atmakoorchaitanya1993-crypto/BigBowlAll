import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

export default function Signup() {

const router = useRouter();

const [name,setName] = useState("");
const [phone,setPhone] = useState("");
const [email,setEmail] = useState("");
const [loading,setLoading] = useState(false);

const handleSendOtp = async () => {

if (!name.trim()) {
Alert.alert("Enter your name");
return;
}

if (phone.length !== 10) {
Alert.alert("Enter valid mobile number");
return;
}

if (!email.includes("@")) {
Alert.alert("Enter valid email");
return;
}

setLoading(true);

const { data: existingUser } = await supabase
.from("users")
.select("*")
.eq("phone", phone)
.maybeSingle();

if (existingUser) {
setLoading(false);
Alert.alert("Phone already registered");
return;
}

const { error } = await supabase
.from("users")
.insert([
{
name,
phone,
email
}
]);

setLoading(false);

if (error) {
Alert.alert(error.message);
return;
}

router.push({
pathname:"/otp",
params:{ phone, dummyOtp:"1234" }
});

};

return (

<SafeAreaView style={styles.safe}>

<KeyboardAvoidingView
style={styles.safe}
behavior={Platform.OS==="ios" ? "padding" : undefined}
>

<View style={styles.container}>

{/* HEADER */}

<LinearGradient
colors={["#FFC107","#FFD54F"]}
style={styles.header}
>

<Text style={styles.logo}>
<Text style={{color:"#fff"}}>big</Text>
<Text style={{color:"#1A237E"}}>bowl</Text>
</Text>

</LinearGradient>

{/* FORM */}

<View style={styles.card}>

<Text style={styles.title}>Sign Up</Text>

<View style={styles.inputBox}>
<TextInput
placeholder="Full Name"
style={styles.input}
value={name}
onChangeText={setName}
/>
</View>

<View style={styles.phoneRow}>

<Text style={styles.code}>+91</Text>

<TextInput
placeholder="Mobile number"
keyboardType="numeric"
maxLength={10}
style={styles.phoneInput}
value={phone}
onChangeText={setPhone}
/>

</View>

<View style={styles.inputBox}>
<TextInput
placeholder="Email address"
keyboardType="email-address"
style={styles.input}
value={email}
onChangeText={setEmail}
/>
</View>

<TouchableOpacity
style={styles.button}
onPress={handleSendOtp}
disabled={loading}
>

<Text style={styles.btnText}>
{loading ? "Processing..." : "Send OTP"}
</Text>

</TouchableOpacity>

</View>

{/* IMAGE */}

<View style={styles.imageContainer}>

<Image
source={require("../assets/signupVector.jpg")}
style={styles.bottomImage}
/>

</View>

</View>

</KeyboardAvoidingView>

</SafeAreaView>

);

}

const styles = StyleSheet.create({

safe:{
flex:1,
backgroundColor:"#FFF8E1"
},

container:{
flex:1
},

header:{
paddingVertical:35,
alignItems:"center",
borderBottomLeftRadius:40,
borderBottomRightRadius:40
},

logo:{
fontSize:38,
fontWeight:"bold"
},

card:{
paddingHorizontal:30,
marginTop:20
},

title:{
fontSize:28,
textAlign:"center",
fontWeight:"bold",
marginBottom:20
},

inputBox:{
borderWidth:1,
borderColor:"#FFC107",
borderRadius:10,
marginBottom:15,
paddingHorizontal:15,
height:50,
justifyContent:"center"
},

input:{
flex:1
},

phoneRow:{
flexDirection:"row",
alignItems:"center",
borderWidth:1,
borderColor:"#FFC107",
borderRadius:10,
marginBottom:15,
paddingHorizontal:15,
height:50
},

code:{
fontSize:16,
marginRight:10
},

phoneInput:{
flex:1
},

button:{
backgroundColor:"#FFC107",
padding:15,
borderRadius:25,
alignItems:"center",
marginTop:10
},

btnText:{
color:"white",
fontWeight:"bold",
fontSize:16
},

imageContainer:{
flex:1,
justifyContent:"flex-end",
marginTop:20
},

bottomImage:{
width:"100%",
height:"100%",
borderTopLeftRadius:40,
borderTopRightRadius:40,
resizeMode:"cover"
}

});