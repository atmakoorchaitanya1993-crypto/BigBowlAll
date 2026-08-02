import { Entypo, FontAwesome, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import MapView, { Marker } from "react-native-maps";

const { width } = Dimensions.get("window");

export default function Contact() {

  const callPhone = () => {
    Linking.openURL("tel:+919876543210");
  };

  const openEmail = () => {
    Linking.openURL("mailto:info@bigbowl.com");
  };

  const openMap = () => {
    const latitude = 17.385;
    const longitude = 78.4867;

    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const openLink = (url) => {
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* HEADER */}
      <LinearGradient colors={["#FFC107", "#FFD54F"]} style={styles.header}>
        <Text style={styles.logo}>
          <Text style={{ color: "white" }}>big</Text>
          <Text style={{ color: "#1A237E" }}>bowl</Text>
        </Text>

        <Text style={styles.title}>Contact Us</Text>
      </LinearGradient>

      {/* CONTENT CARD */}
      <View style={styles.card}>

        {/* EMAIL */}
        <TouchableOpacity style={styles.row} onPress={openEmail}>
          <View style={styles.iconBox}>
            <Ionicons name="mail" size={22} color="#fff" />
          </View>
          <Text style={styles.text}>info@bigbowl.com</Text>
        </TouchableOpacity>

        {/* PHONE */}
        <TouchableOpacity style={styles.row} onPress={callPhone}>
          <View style={styles.iconBox}>
            <Ionicons name="call" size={22} color="#fff" />
          </View>
          <Text style={styles.text}>+91 98765 43210</Text>
        </TouchableOpacity>

        {/* ADDRESS */}
        <TouchableOpacity style={styles.row} onPress={openMap}>
          <View style={styles.iconBox}>
            <Ionicons name="location" size={22} color="#fff" />
          </View>
          <Text style={styles.text}>123, Sector 21, City</Text>
        </TouchableOpacity>

        {/* MAP */}
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: 17.385,
            longitude: 78.4867,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{ latitude: 17.385, longitude: 78.4867 }}
            title="BigBowl"
            description="123, Sector 21, City"
          />
        </MapView>

        {/* FOLLOW */}
        <Text style={styles.follow}>Follow Us</Text>

        <View style={styles.socialRow}>
          <TouchableOpacity
            style={styles.socialIcon}
            onPress={() => openLink("https://facebook.com")}
          >
            <FontAwesome name="facebook" size={26} color="#3b5998" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialIcon}
            onPress={() => openLink("https://wa.me/919876543210")}
          >
            <FontAwesome name="whatsapp" size={26} color="#25D366" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialIcon}
            onPress={() => openLink("https://instagram.com")}
          >
            <Entypo name="instagram" size={26} color="#C13584" />
          </TouchableOpacity>
        </View>
      </View>

      {/* BOTTOM IMAGE */}
    
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8E1",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  logo: {
    fontSize: 40,
    fontWeight: "bold",
  },
  title: {
    marginTop: 15,
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  iconBox: {
    backgroundColor: "#FFC107",
    padding: 10,
    borderRadius: 10,
    marginRight: 15,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  follow: {
    marginTop: 10,
    marginBottom: 15,
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  socialIcon: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    elevation: 4,
  },
  map: {
    width: "100%",
    height: 200,
    borderRadius: 15,
    marginBottom: 20,
  },
  bottomImage: {
    width: width,
    height: 200,
  },
});
