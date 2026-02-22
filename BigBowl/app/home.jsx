import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: "#F4F4F6" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <LinearGradient
          colors={["#F7B500", "#FFD95A"]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <Text style={styles.logo}>
              <Text style={{ color: "#fff" }}>big</Text>
              <Text style={{ color: "#1A237E" }}>bowl</Text>
            </Text>

            <TouchableOpacity style={styles.loginBtn}>
              <Ionicons name="person-outline" size={18} />
              <Text style={{ marginLeft: 5 }}>Login</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.deliveryBox}>
            <View>
              <Text style={{ fontSize: 12 }}>Deliver to</Text>
              <Text style={{ fontWeight: "bold" }}>
                Home • Sector 21, City
              </Text>
            </View>
            <View style={styles.timeBox}>
              <Ionicons name="time-outline" size={18} />
              <Text style={{ marginLeft: 5 }}>30 mins</Text>
            </View>
          </View>
        </LinearGradient>

        {/* DASHBOARD SLIDER */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginVertical: 15 }}
        >
          <Image
            source={require("../assets/banner1.jpg")}
            style={styles.banner}
          />
          <Image
            source={require("../assets/banner2.jpg")}
            style={styles.banner}
          />
        </ScrollView>

        {/* BOX CARDS */}
        <View style={styles.cardGrid}>
          {renderCard("Catering", "Large gatherings")}
          {renderCard("Party Box", "Small gatherings")}
          {renderCard("Office Box", "Healthy lunch")}
          {renderCard("Kids Box", "Fun meals")}
        </View>

        {/* OCCASIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Occasions We Cater</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {renderOccasion("Wedding")}
            {renderOccasion("Birthday")}
            {renderOccasion("Corporate")}
          </ScrollView>
        </View>

        {/* REVIEW CARD */}
        <View style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={styles.avatar}>
              <Text style={{ fontWeight: "bold" }}>S</Text>
            </View>
            <View>
              <Text style={{ fontWeight: "bold" }}>Sara</Text>
              <Text style={{ color: "#F7B500" }}>Party Box</Text>
            </View>
          </View>

          <Text style={{ marginVertical: 10 }}>
            Our guests loved the snack box. Beautiful packaging and dips were amazing.
          </Text>

          <View style={{ flexDirection: "row" }}>
            {Array(5)
              .fill()
              .map((_, i) => (
                <Ionicons key={i} name="star" size={20} color="#F7B500" />
              ))}
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* BOTTOM NAV */}
      <View style={styles.bottomNav}>
        {renderBottom("home-outline", "Home")}
        {renderBottom("cart-outline", "Cart")}
        {renderBottom("call-outline", "Contact")}
      </View>
    </View>
  );
}

function renderCard(title, subtitle) {
  return (
    <View style={styles.card}>
      <Image
        source={require("../assets/food.jpg")}
        style={styles.cardImage}
      />
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </View>
  );
}

function renderOccasion(title) {
  return (
    <View style={styles.occasionCard}>
      <Image
        source={require("../assets/event.jpg")}
        style={styles.occasionImage}
      />
      <Text style={{ fontWeight: "600", marginTop: 8 }}>{title}</Text>
    </View>
  );
}

function renderBottom(icon, label) {
  return (
    <TouchableOpacity style={{ alignItems: "center" }}>
      <Ionicons name={icon} size={24} color="#F7B500" />
      <Text style={{ fontSize: 12 }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontSize: 28,
    fontWeight: "bold",
  },
  loginBtn: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: "center",
  },
  deliveryBox: {
    marginTop: 15,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  banner: {
    width: width * 0.85,
    height: 180,
    borderRadius: 20,
    marginLeft: 15,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  card: {
    width: width * 0.45,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 10,
    marginBottom: 15,
  },
  cardImage: {
    width: "100%",
    height: 100,
    borderRadius: 12,
  },
  cardTitle: {
    fontWeight: "600",
    marginTop: 8,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#777",
  },
  section: {
    marginTop: 10,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  occasionCard: {
    width: width * 0.4,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 10,
    marginRight: 15,
    alignItems: "center",
  },
  occasionImage: {
    width: "100%",
    height: 120,
    borderRadius: 12,
  },
  reviewCard: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 20,
    borderRadius: 20,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFD95A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 70,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});