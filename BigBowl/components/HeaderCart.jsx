import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { TouchableOpacity } from "react-native";

export default function HeaderCart(){

const router = useRouter();

return(

<TouchableOpacity
onPress={()=>router.push("/cart")}
style={{marginRight:15}}
>

<Ionicons name="cart-outline" size={26} color="#1A237E"/>

</TouchableOpacity>

);

}