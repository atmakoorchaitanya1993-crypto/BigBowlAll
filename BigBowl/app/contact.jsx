import { Entypo, FontAwesome, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

export default function Contact(){

/* SAFE LINK FUNCTION */

const openLink = async (url) => {
try{
const supported = await Linking.canOpenURL(url);
if(supported){
await Linking.openURL(url);
}
}catch(error){
console.log("Link error:",error);
}
};

/* ACTIONS */

const callPhone = () => {
openLink("tel:+919876543210");
};

const openEmail = () => {
openLink("mailto:info@bigbowl.com");
};

const openMap = () => {

const latitude = 17.385;
const longitude = 78.4867;

const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

openLink(url);

};

return(

<SafeAreaView style={styles.safe}>

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
>

{/* HEADER */}

<LinearGradient
colors={["#FFC107","#FFD54F"]}
style={styles.header}
>

<Text style={styles.logo}>
<Text style={{color:"#fff"}}>big</Text>
<Text style={{color:"#1A237E"}}>bowl</Text>
</Text>

<Text style={styles.title}>Contact Us</Text>

</LinearGradient>

{/* CARD */}

<View style={styles.card}>

{/* EMAIL */}

<TouchableOpacity style={styles.row} onPress={openEmail}>

<View style={styles.iconBox}>
<Ionicons name="mail" size={22} color="#fff"/>
</View>

<Text style={styles.text}>
info@bigbowl.com
</Text>

</TouchableOpacity>

{/* PHONE */}

<TouchableOpacity style={styles.row} onPress={callPhone}>

<View style={styles.iconBox}>
<Ionicons name="call" size={22} color="#fff"/>
</View>

<Text style={styles.text}>
+91 98765 43210
</Text>

</TouchableOpacity>

{/* ADDRESS */}

<TouchableOpacity style={styles.row} onPress={openMap}>

<View style={styles.iconBox}>
<Ionicons name="location" size={22} color="#fff"/>
</View>

<Text style={styles.text}>
123, Sector 21, City
</Text>

</TouchableOpacity>

{/* FOLLOW */}

<Text style={styles.follow}>
Follow Us
</Text>

<View style={styles.socialRow}>

<TouchableOpacity
style={styles.socialIcon}
onPress={()=>openLink("https://facebook.com")}
>
<FontAwesome name="facebook" size={26} color="#3b5998"/>
</TouchableOpacity>

<TouchableOpacity
style={styles.socialIcon}
onPress={()=>openLink("https://wa.me/919876543210")}
>
<FontAwesome name="whatsapp" size={26} color="#25D366"/>
</TouchableOpacity>

<TouchableOpacity
style={styles.socialIcon}
onPress={()=>openLink("https://instagram.com")}
>
<Entypo name="instagram" size={26} color="#C13584"/>
</TouchableOpacity>

</View>

</View>

</ScrollView>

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
paddingVertical:40,
alignItems:"center",
borderBottomLeftRadius:40,
borderBottomRightRadius:40
},

logo:{
fontSize:40,
fontWeight:"bold"
},

title:{
marginTop:10,
fontSize:24,
fontWeight:"bold",
color:"#333"
},

card:{
backgroundColor:"#fff",
marginHorizontal:20,
marginTop:20,
borderRadius:20,
padding:20,
elevation:5
},

row:{
flexDirection:"row",
alignItems:"center",
backgroundColor:"#f7f7f7",
padding:14,
borderRadius:15,
marginBottom:15
},

iconBox:{
backgroundColor:"#FFC107",
padding:10,
borderRadius:10,
marginRight:15
},

text:{
fontSize:16,
fontWeight:"600",
color:"#333",
flexShrink:1
},

follow:{
marginBottom:15,
fontSize:20,
fontWeight:"bold",
textAlign:"center"
},

socialRow:{
flexDirection:"row",
justifyContent:"space-around"
},

socialIcon:{
backgroundColor:"#fff",
padding:14,
borderRadius:15,
elevation:4
}

});