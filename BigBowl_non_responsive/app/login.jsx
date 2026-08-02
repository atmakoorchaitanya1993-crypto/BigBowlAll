import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

export default function Login() {

  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {

    const cleanPhone = phone.trim();

    if (cleanPhone.length !== 10) {
      Alert.alert("Invalid Number", "Enter valid 10 digit mobile number");
      return;
    }

    setLoading(true);

    try {

      const { data, error } = await supabase
        .from("users")
        .select("id, phone")
        .eq("phone", cleanPhone)
        .maybeSingle();

      setLoading(false);

      if (error) {
        Alert.alert("Database Error", error.message);
        return;
      }

      if (!data) {
        Alert.alert(
          "Account Not Found",
          "This number is not registered.\nPlease create an account.",
          [
            { text: "Create Account", onPress: () => router.push("/signup") },
            { text: "Cancel", style: "cancel" },
          ]
        );
        return;
      }

      router.push({
        pathname: "/otp",
        params: { phone: cleanPhone, dummyOtp: "1234" },
      });

    } catch (err) {

      setLoading(false);
      Alert.alert("Unexpected Error", "Try again");

    }
  };

  return (

    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* HEADER */}
      <LinearGradient
        colors={["#FFC107", "#FFD54F"]}
        style={styles.topSection}
      >

        <Text style={styles.logo}>
          <Text style={{ color: "white" }}>big</Text>
          <Text style={{ color: "#1A237E" }}>bowl</Text>
        </Text>

      </LinearGradient>


      {/* FORM */}
      <View style={styles.card}>

        <Text style={styles.title}>Login</Text>

        <Text style={styles.subtitle}>
          Enter registered mobile number
        </Text>

        <View style={styles.inputBox}>

          <Text style={styles.code}>+91</Text>

          <TextInput
            placeholder="Mobile number"
            keyboardType="numeric"
            maxLength={10}
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
          />

        </View>


        <TouchableOpacity
          style={styles.button}
          onPress={handleSendOtp}
          disabled={loading}
        >

          <Text style={styles.btnText}>
            {loading ? "Checking..." : "Send OTP"}
          </Text>

        </TouchableOpacity>


        <TouchableOpacity onPress={() => router.push("/signup")}>
          <Text style={styles.signup}>Create Account</Text>
        </TouchableOpacity>

      </View>


      {/* FULL WIDTH IMAGE */}
      <Image
        source={require("../assets/loginVector.jpg")}
        style={styles.loginImage}
      />

    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#FFF8E1"
  },

  topSection:{
    height:200,
    justifyContent:"center",
    alignItems:"center",
    borderBottomLeftRadius:40,
    borderBottomRightRadius:40
  },

  logo:{
    fontSize:40,
    fontWeight:"bold"
  },

  card:{
    padding:25,
    marginTop:-40
  },

  title:{
    fontSize:28,
    fontWeight:"bold",
    textAlign:"center",
    marginTop:40,
    marginBottom:10,
    color:"#1A237E"
  },

  subtitle:{
    textAlign:"center",
    marginBottom:25,
    color:"#555"
  },

  inputBox:{
    flexDirection:"row",
    alignItems:"center",
    borderWidth:1,
    borderColor:"#FFC107",
    borderRadius:15,
    paddingHorizontal:10,
    marginBottom:20,
    height:55
  },

  code:{
    marginRight:10,
    fontSize:16
  },

  input:{
    flex:1
  },

  button:{
    backgroundColor:"#FFC107",
    padding:15,
    borderRadius:30,
    alignItems:"center",
    marginTop:10
  },

  btnText:{
    fontWeight:"bold",
    fontSize:16,
    color:"white"
  },

  signup:{
    textAlign:"center",
    marginTop:20,
    fontSize:16,
    color:"#FFC107",
    fontWeight:"bold"
  },

  loginImage:{
    width:"100%",
    height:600,
    borderTopLeftRadius:30,
borderTopRightRadius:30,
    resizeMode:"cover",
    marginTop:10
  }

});