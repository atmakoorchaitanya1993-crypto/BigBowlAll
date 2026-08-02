import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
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
import { USE_DUMMY_OTP } from "../config";

export default function OTP() {

const router = useRouter();
const params = useLocalSearchParams();
const { phone, dummyOtp } = params;

const [otp,setOtp] = useState(["","","",""]);
const inputRefs = useRef([]);

const handleChange = (text,index)=>{

const newOtp = [...otp];
newOtp[index] = text;
setOtp(newOtp);

if(text && index < 3){
inputRefs.current[index+1].focus();
}

};

const verifyOTP = ()=>{

const enteredOtp = otp.join("");

if(enteredOtp.length !== 4){
Alert.alert("Enter valid 4 digit OTP");
return;
}

if(USE_DUMMY_OTP && enteredOtp === dummyOtp){

Alert.alert("Login Successful");

router.replace({
pathname:"/home",
params:{ phone }
});

}else{
Alert.alert("Invalid OTP");
}

};

return(

<SafeAreaView style={styles.safe}>

<KeyboardAvoidingView
style={styles.safe}
behavior={Platform.OS==="ios"?"padding":undefined}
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

{/* CONTENT */}

<View style={styles.card}>

<Text style={styles.title}>OTP Verification</Text>

<Text style={styles.subtitle}>OTP sent to</Text>

<Text style={styles.phone}>+91-{phone}</Text>

{/* OTP INPUTS */}

<View style={styles.otpContainer}>

{otp.map((digit,index)=>(
<TextInput
key={index}
ref={(ref)=>inputRefs.current[index]=ref}
style={styles.otpBox}
keyboardType="numeric"
maxLength={1}
value={digit}
onChangeText={(text)=>handleChange(text,index)}
/>
))}

</View>

<TouchableOpacity style={styles.button} onPress={verifyOTP}>
<Text style={styles.btnText}>Verify</Text>
</TouchableOpacity>

<Text style={styles.dummy}>
Dummy OTP: {dummyOtp}
</Text>

</View>

{/* IMAGE */}

<View style={styles.imageContainer}>

<Image
source={require("../assets/otpVector.jpg")}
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
paddingHorizontal:25,
marginTop:20
},

title:{
fontSize:24,
fontWeight:"bold",
textAlign:"center",
color:"#1A237E"
},

subtitle:{
textAlign:"center",
color:"#555",
marginTop:5
},

phone:{
textAlign:"center",
fontWeight:"bold",
marginVertical:10
},

otpContainer:{
flexDirection:"row",
justifyContent:"space-between",
marginVertical:25
},

otpBox:{
width:55,
height:55,
borderWidth:1,
borderColor:"#FFC107",
borderRadius:12,
textAlign:"center",
fontSize:22,
backgroundColor:"#fff"
},

button:{
backgroundColor:"#FFC107",
padding:15,
borderRadius:30,
alignItems:"center"
},

btnText:{
color:"white",
fontWeight:"bold",
fontSize:16
},

dummy:{
textAlign:"center",
marginTop:15
},

imageContainer:{
flex:1,
justifyContent:"flex-end",
marginTop:20
},

bottomImage:{
width:"100%",
height:"100%",
borderTopLeftRadius:30,
borderTopRightRadius:30,
resizeMode:"cover"
}

});