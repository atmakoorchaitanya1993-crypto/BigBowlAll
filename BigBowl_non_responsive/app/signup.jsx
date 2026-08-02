import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

export default function Signup() {

  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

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
          name: name,
          phone: phone,
          email: email,
        },
      ]);

    setLoading(false);

    if (error) {
      Alert.alert(error.message);
      return;
    }

    router.push({
      pathname: "/otp",
      params: { phone, dummyOtp: "1234" },
    });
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


      {/* FOOD IMAGE */}
      <Image
        source={require("../assets/signupVector.jpg")}
        style={styles.bottomImage}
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
    alignItems:"center"
  },

  logo:{
    fontSize:38,
    fontWeight:"bold"
  },

  card:{
    padding:30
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
    height:55,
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
    height:55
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
    fontWeight:"bold"
  },

  bottomImage:{
    width:"100%",
    height:530,
    borderTopLeftRadius:40,
borderTopRightRadius:40,
    resizeMode:"cover",
    marginTop:10
  }

});