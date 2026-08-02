import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function FooterNav(){

const router = useRouter();

return(

<View style={styles.footer}>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/home")}
>
<Ionicons name="home" size={24} color="#F7B500"/>
<Text style={styles.label}>Home</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/cart")}
>
<Ionicons name="cart" size={24} color="#F7B500"/>
<Text style={styles.label}>Cart</Text>
</TouchableOpacity>

<TouchableOpacity
style={styles.item}
onPress={()=>router.push("/contact")}
>
<Ionicons name="call" size={24} color="#F7B500"/>
<Text style={styles.label}>Contact</Text>
</TouchableOpacity>

</View>

);
}

const styles = StyleSheet.create({

footer:{
flexDirection:"row",
justifyContent:"space-around",
alignItems:"center",
backgroundColor:"#fff",
paddingVertical:10,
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