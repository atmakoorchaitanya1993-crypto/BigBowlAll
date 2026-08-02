import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Catering() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);

  const [timeSlot, setTimeSlot] = useState("12:00 AM");
  const [eventType, setEventType] = useState("Wedding");
  const [mealType, setMealType] = useState("Breakfast");

  const [totalGuests, setTotalGuests] = useState(50);
  const [veg, setVeg] = useState(25);
  const [nonVeg, setNonVeg] = useState(25);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const isGuestValid = veg + nonVeg === totalGuests;

  // 🔹 GENERATE 24 HOUR TIME SLOTS
  const generateTimeSlots = () => {
  const slots = [];

  for (let hour = 6; hour <= 23; hour++) {
    const period = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 === 0 ? 12 : hour % 12;

    slots.push(`${formattedHour.toString().padStart(2, "0")}:00 ${period}`);
  }

  return slots;
};

const timeSlots = generateTimeSlots();


  // 🔹 FETCH SAVED ADDRESSES
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!params.phone) return;

      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_phone", params.phone);

      if (data) {
        setAddresses(data);

        if (data.length > 0) {
          setSelectedAddressId(data[0].id);
        }
      }
    };

    fetchAddresses();
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F5F5F5" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <LinearGradient colors={["#F7B500", "#FFD95A"]} style={styles.header}>
            <Text style={styles.headerTitle}>Catering Details</Text>

          </LinearGradient>

          {/* EVENT DETAILS */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Event Details</Text>
            

            <TouchableOpacity
              style={styles.row}
              onPress={() => setShowDate(true)}
            >
              <Text>Select Date</Text>
              <Text>{date.toDateString()}</Text>
            </TouchableOpacity>

            {showDate && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                minimumDate={new Date()} // ❗ prevent past dates
                onChange={(event, selectedDate) => {
                  setShowDate(false);
                  if (selectedDate) setDate(selectedDate);
                }}
              />
            )}

            {/* TIME SLOT */}
            <View style={styles.row}>
              <Text>Time Slot</Text>

              <Picker
                selectedValue={timeSlot}
                style={{ width: 150 }}
                onValueChange={(value) => setTimeSlot(value)}
              >
                {timeSlots.map((time, index) => (
                  <Picker.Item key={index} label={time} value={time} />
                ))}
              </Picker>
            </View>

            {/* EVENT TYPE */}
            <View style={styles.row}>
              <Text>Event Type</Text>

              <Picker
                selectedValue={eventType}
                style={{ width: 150 }}
                onValueChange={setEventType}
              >
                <Picker.Item label="Wedding" value="Wedding" />
                <Picker.Item label="Birthday" value="Birthday" />
                <Picker.Item label="Corporate" value="Corporate" />
                <Picker.Item label="House Party" value="House Party" />
                <Picker.Item label="Anniversary" value="Anniversary" />
              </Picker>
            </View>

            {/* MEAL TYPE */}
            <View style={styles.row}>
              <Text>Meal Type</Text>

              <Picker
                selectedValue={mealType}
                style={{ width: 150 }}
                onValueChange={setMealType}
              >
                <Picker.Item label="Breakfast" value="Breakfast" />
                <Picker.Item label="Lunch" value="Lunch" />
                <Picker.Item label="Dinner" value="Dinner" />
              </Picker>
            </View>
          </View>

          {/* ADDRESS */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Select Delivery Address</Text>

            {addresses.length === 0 ? (
              <Text style={{ color: "red" }}>No saved addresses found.</Text>
            ) : (
              <Picker
                selectedValue={selectedAddressId}
                onValueChange={(value) => setSelectedAddressId(value)}
              >
                {addresses.map((addr) => (
                  <Picker.Item
                    key={addr.id}
                    label={`${addr.full_address}, ${addr.city}, ${addr.state}`}
                    value={addr.id}
                  />
                ))}
              </Picker>
            )}
          </View>

          {/* GUESTS */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Guests</Text>

            {renderGuestInput("Total Guests", totalGuests, setTotalGuests)}
            {renderGuestInput("Veg Plates", veg, setVeg)}
            {renderGuestInput("Non-Veg Plates", nonVeg, setNonVeg)}

            {!isGuestValid && (
              <Text style={styles.warning}>
                ⚠ Veg + Non-Veg must equal Total Guests
              </Text>
            )}
          </View>

          {/* CONTINUE BUTTON */}
          <TouchableOpacity
            style={[
              styles.continueButton,
              (!isGuestValid || !selectedAddressId) && { opacity: 0.5 },
            ]}
            disabled={!isGuestValid || !selectedAddressId}
            onPress={() => {
              const selectedAddress = addresses.find(
                (a) => a.id === selectedAddressId
              );

              router.push({
                pathname: "/menu",
                params: {
                  ...params,
                  eventDate: date.toISOString(),
                  eventTime: timeSlot,
                  eventType,
                  mealType,
                  totalGuests,
                  vegPlates: veg,
                  nonVegPlates: nonVeg,
                  deliveryAddress: selectedAddress?.full_address,
                  city: selectedAddress?.city,
                  state: selectedAddress?.state,
                },
              });
            }}
          >
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

function renderGuestInput(label, value, setter) {
  return (
    <View style={styles.row}>
      <Text>{label}</Text>

      <TextInput
        keyboardType="numeric"
        value={String(value)}
        onChangeText={(text) => setter(Number(text))}
        style={styles.guestInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 70,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: "600",
    marginBottom: 10,
  },
  row: {
    backgroundColor: "#F0F0F0",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  guestInput: {
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    width: 70,
    textAlign: "center",
  },
  warning: {
    color: "red",
    marginTop: 10,
    fontSize: 12,
  },
  continueButton: {
    backgroundColor: "#F7B500",
    marginHorizontal: 60,
    padding: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  continueText: {
    color: "#fff",
    fontWeight: "bold",
  },
});