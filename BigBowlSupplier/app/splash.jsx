import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";

export default function Splash() {

const router = useRouter();

useEffect(() => {

const timer = setTimeout(() => {
router.replace("/login");
}, 2500);

return () => clearTimeout(timer);

}, []);

return (

<View style={styles.container}>

<Image
  source={require("../assets/images/splash.png")}  // ✅ CORRECT
  style={styles.image}
  resizeMode="cover"
/>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#fff"
},

image:{
position:"absolute",
top:0,
left:0,
right:0,
bottom:0,
width:"100%",
height:"100%"
}


});