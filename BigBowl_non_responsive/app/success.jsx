import React, { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Linking from "expo-linking";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function Success() {

const router = useRouter();
const params = useLocalSearchParams();

useEffect(() => {
  if (!params?.phone) return;
  processOrder();
}, []);

const generateInvoiceNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `INV-${year}-${random}`;
};

const capitalize = (text) => {
  if (!text) return "";
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatItems = (json) => {
  if (!json) return "-";

  try {
    const obj = JSON.parse(json);

    let html = "";

    Object.keys(obj).forEach((section) => {
      const items = obj[section]
        .map((item) => capitalize(item))
        .join(", ");

      html += `<div><b>${capitalize(section)}:</b> ${items}</div>`;
    });

    return html;
  } catch {
    return "-";
  }
};

const getPackagePrice = (pkg, type) => {

  const name = (pkg || "").toLowerCase();

  if (type === "veg") {
    if (name.includes("silver")) return 300;
    if (name.includes("gold")) return 550;
    if (name.includes("premium")) return 800;
  }

  if (type === "nonveg") {
    if (name.includes("silver")) return 400;
    if (name.includes("gold")) return 650;
    if (name.includes("premium")) return 900;
  }

  return 0;
};

const calculateTotals = () => {

  const vegPlates = Number(params.vegPlates || 0);
  const nonVegPlates = Number(params.nonVegPlates || 0);

  const vegPrice = getPackagePrice(params.vegPackage, "veg");
  const nonVegPrice = getPackagePrice(params.nonVegPackage, "nonveg");

  const vegTotal = vegPlates * vegPrice;
  const nonVegTotal = nonVegPlates * nonVegPrice;

  const delivery = Number(params.deliveryCharge || 0);

  const subTotal = vegTotal + nonVegTotal + delivery;

  const gst = Math.round(subTotal * 0.18);
  const discount = Math.round(subTotal * 0.15);

  const grandTotal = subTotal + gst - discount;

  return {
    vegPlates,
    nonVegPlates,
    vegTotal,
    nonVegTotal,
    delivery,
    gst,
    discount,
    grandTotal
  };
};

const generateInvoicePDF = async (invoiceNumber, totals) => {

const vegItemsFormatted = formatItems(params.vegItems);
const nonVegItemsFormatted = formatItems(params.nonVegItems);

const html = `
<html>
<head>

<style>

body{
font-family:Arial, sans-serif;
padding:25px;
color:#333;
}

.header{
text-align:center;
margin-bottom:20px;
}

.header h1{
color:#c96a00;
margin-bottom:5px;
}

.header h2{
margin-top:0;
font-weight:600;
}

.info{
width:100%;
border-collapse:collapse;
margin-bottom:20px;
}

.info td{
padding:6px;
font-size:14px;
}

.sectionTitle{
font-weight:bold;
margin-top:15px;
margin-bottom:8px;
}

.table{
width:100%;
border-collapse:collapse;
font-size:14px;
}

.table th{
background:#E9B93E;
border:1px solid #ccc;
padding:8px;
text-align:center;
}

.table td{
border:1px solid #ccc;
padding:8px;
vertical-align:top;
}

.package{
width:110px;
text-align:center;
}

.items{
line-height:1.6;
}

.center{
text-align:center;
}

.summary{
width:100%;
border-collapse:collapse;
margin-top:15px;
font-size:14px;
}

.summary td{
border:1px solid #ccc;
padding:10px;
}

.summary td:last-child{
text-align:right;
}

.total{
font-weight:bold;
background:#f7f7f7;
}

</style>

</head>

<body>

<div class="header">
<h1>BIGBOWL</h1>
<h2>INVOICE</h2>
</div>

<table class="info">

<tr>
<td><b>Invoice Number:</b> ${invoiceNumber}</td>
<td style="text-align:right"><b>Invoice Date:</b> ${new Date().toLocaleDateString()}</td>
</tr>

<tr>
<td><b>Phone:</b> ${params.phone}</td>
<td style="text-align:right"><b>Event Time:</b> ${params.eventTime}</td>
</tr>

<tr>
<td><b>Event Date:</b> ${params.eventDate}</td>
<td></td>
</tr>

<tr>
<td colspan="2"><b>Delivery Address:</b> ${capitalize(params.deliveryAddress)}</td>
</tr>

</table>

<div class="sectionTitle">Package Details</div>

<table class="table">

<tr>
<th>Package</th>
<th>Items</th>
<th>Plates</th>
<th>Total</th>
</tr>

<tr>
<td class="package">Veg - ${capitalize(params.vegPackage)}</td>
<td class="items">${vegItemsFormatted}</td>
<td class="center">${totals.vegPlates}</td>
<td class="center">₹${totals.vegTotal}</td>
</tr>

<tr>
<td class="package">Non Veg - ${capitalize(params.nonVegPackage)}</td>
<td class="items">${nonVegItemsFormatted}</td>
<td class="center">${totals.nonVegPlates}</td>
<td class="center">₹${totals.nonVegTotal}</td>
</tr>

</table>

<div class="sectionTitle">Charges Summary</div>

<table class="summary">

<tr>
<td>Delivery Charge</td>
<td>₹${totals.delivery}</td>
</tr>

<tr>
<td>GST (18%)</td>
<td>₹${totals.gst}</td>
</tr>

<tr>
<td>Discount (15%)</td>
<td>- ₹${totals.discount}</td>
</tr>

<tr class="total">
<td>Grand Total</td>
<td>₹${totals.grandTotal}</td>
</tr>

<tr>
<td>Advance Paid</td>
<td>₹${params.advance}</td>
</tr>

<tr class="total">
<td>Remaining Amount</td>
<td>₹${params.remaining}</td>
</tr>

</table>

</body>
</html>
`;

const { uri } = await Print.printToFileAsync({ html });

return uri;
};

const uploadInvoice = async (fileUri, invoiceNumber) => {

const base64 = await FileSystem.readAsStringAsync(fileUri,{encoding:"base64"});

const arrayBuffer = Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer;

const fileName = `${invoiceNumber}_${Date.now()}.pdf`;

const { error } = await supabase.storage
.from("invoices")
.upload(fileName,arrayBuffer,{
contentType:"application/pdf",
upsert:true
});

if(error){
console.log("Upload error:",error);
return null;
}

const { data } = supabase.storage
.from("invoices")
.getPublicUrl(fileName);

return data.publicUrl;
};

const processOrder = async () => {

try{

const invoiceNumber = generateInvoiceNumber();

const totals = calculateTotals();

const pdfUri = await generateInvoicePDF(invoiceNumber,totals);

const invoiceUrl = await uploadInvoice(pdfUri,invoiceNumber);

const { error } = await supabase
.from("orders")
.insert([{

user_phone:params.phone,

veg_package:params.vegPackage,
nonveg_package:params.nonVegPackage,

veg_plates:totals.vegPlates,
nonveg_plates:totals.nonVegPlates,

veg_total:totals.vegTotal,
nonveg_total:totals.nonVegTotal,

delivery_charge:totals.delivery,
gst:totals.gst,
discount:totals.discount,

grand_total:totals.grandTotal,

advance_paid:Number(params.advance),
remaining_amount:Number(params.remaining),

veg_items:params.vegItems,
nonveg_items:params.nonVegItems,

delivery_address:params.deliveryAddress,

event_date:params.eventDate,
event_time:params.eventTime,

invoice_number:invoiceNumber,
invoice_url:invoiceUrl,

status:"Confirmed"

}]);

if(error){
console.log("INSERT ERROR:",error);
return;
}

if(invoiceUrl){

const freshUrl = invoiceUrl+"?v="+Date.now();

Linking.openURL(
`https://wa.me/91${params.phone}?text=Your BigBowl Catering Invoice: ${freshUrl}`
);

}

}catch(err){
console.log("PROCESS ERROR:",err);
}

};

return(

<View style={styles.container}>

<Text style={styles.icon}>✅</Text>

<Text style={styles.title}>Payment Successful!</Text>

<Text style={styles.subtitle}>
Your catering order has been confirmed.
</Text>

<TouchableOpacity
style={styles.homeBtn}
onPress={()=>router.replace({pathname:"/(tabs)/home",params:{phone:params.phone}})}
>

<Text style={styles.homeText}>Go to Home</Text>

</TouchableOpacity>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
justifyContent:"center",
alignItems:"center",
backgroundColor:"#F8F2E6"
},

icon:{fontSize:70},

title:{
fontSize:24,
fontWeight:"bold",
marginTop:20
},

subtitle:{
fontSize:16,
textAlign:"center",
marginTop:10,
marginBottom:40
},

homeBtn:{
backgroundColor:"#F4C542",
padding:16,
borderRadius:30,
width:220,
alignItems:"center"
},

homeText:{
fontWeight:"bold",
fontSize:16
}

});