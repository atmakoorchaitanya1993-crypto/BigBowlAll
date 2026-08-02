import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function FooterNav() {

const router = useRouter();

const goHome = async () => {
const phone = await AsyncStorage.getItem("userPhone");

router.replace({
pathname: "/home",
params: { phone }
});
};

const goCart = async () => {
const phone = await AsyncStorage.getItem("userPhone");

router.push({
pathname: "/cart",
params: { phone }
});
};

const goContact = async () => {
const phone = await AsyncStorage.getItem("userPhone");

router.push({
pathname: "/contact",
params: { phone }
});
};

return (

<View style={styles.footer}>

<TouchableOpacity style={styles.item} onPress={goHome}>
<Ionicons name="home" size={24} color="#F7B500"/>
<Text style={styles.label}>Home</Text>
</TouchableOpacity>

<TouchableOpacity style={styles.item} onPress={goCart}>
<Ionicons name="cart" size={24} color="#F7B500"/>
<Text style={styles.label}>Cart</Text>
</TouchableOpacity>

<TouchableOpacity style={styles.item} onPress={goContact}>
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