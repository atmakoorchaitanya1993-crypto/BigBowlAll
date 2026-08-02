import { Ionicons } from "@expo/vector-icons";
import { Stack, usePathname, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

function Footer() {

const router = useRouter();

return (

<View style={styles.footer}>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/home")}
>
<Ionicons name="home-outline" size={24} color="#F7B500"/>
<Text style={styles.label}>Home</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/cart")}
>
<Ionicons name="cart-outline" size={24} color="#F7B500"/>
<Text style={styles.label}>Cart</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/contact")}
>
<Ionicons name="call-outline" size={24} color="#F7B500"/>
<Text style={styles.label}>Contact</Text>
</TouchableOpacity>

</View>

);
}

export default function RootLayout(){

const pathname = usePathname();

/* SCREENS WITHOUT FOOTER */

const hideFooter =
pathname === "/splash" ||
pathname === "/login" ||
pathname === "/signup" ||
pathname === "/otp";

return(

<View style={{flex:1}}>

<View style={{flex:1}}>
<Stack screenOptions={{headerShown:false}} />
</View>

{!hideFooter && <Footer/>}

</View>

);

}

const styles = StyleSheet.create({

footer:{
flexDirection:"row",
justifyContent:"space-around",
alignItems:"center",
backgroundColor:"#fff",
paddingVertical:12,
borderTopWidth:1,
borderColor:"#ddd"
},

item:{
alignItems:"center"
},

label:{
fontSize:12
}

});