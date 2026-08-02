import * as Print from "expo-print";
import { useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function Invoice() {

  const params = useLocalSearchParams();

  const order =
    JSON.parse(params.order || "{}");

  // 🔥 ITEMS
  const items =
    order.itemsList || [];

  // 🔥 FILTER ITEMS
  function groupItems(type) {

    return items.filter(item => {

      const category =
        item?.items?.category
          ?.toLowerCase()
          ?.replaceAll(" ", "");

      if (type === "veg") {

        return (
          item?.items?.food_type === "veg"
          ||
          category === "beverages"
          ||
          category === "desserts"
        );
      }

      return (
        item?.items?.food_type === "nonveg"
        ||
        category === "beverages"
        ||
        category === "desserts"
      );

    });

  }

  // 🔥 GROUP CATEGORY
  function buildCategoryRows(items) {

    const grouped = {};

    items.forEach(item => {

      const category =
        item?.items?.category || "Others";

      if (!grouped[category]) {
        grouped[category] = [];
      }

      grouped[category].push(
        item?.items?.name || "-"
      );

    });

    return Object.entries(grouped)
      .map(([category, names]) => `

<tr>

<td
style="
font-weight:bold;
background:#FFF7ED;
width:150px;
"
>
${category}
</td>

<td>
${names.join(", ")}
</td>

</tr>

`)
      .join("");

  }

  const vegItems =
    groupItems("veg");

  const nonVegItems =
    groupItems("nonveg");

  const vegItemsHtml =
    buildCategoryRows(vegItems);

  const nonVegItemsHtml =
    buildCategoryRows(nonVegItems);

  // 🔥 SHARE PDF
  async function downloadInvoice() {

    try {

      const html = `

<html>

<head>

<style>

body{
font-family:Arial;
padding:18px;
background:#F8FAFC;
color:#111827;
}

.page-break{
page-break-before:always;
}

.header{
background:linear-gradient(
135deg,
#F59E0B,
#EA580C
);
padding:26px;
border-radius:22px;
color:white;
margin-bottom:16px;
}

.brand{
font-size:36px;
font-weight:900;
margin-bottom:6px;
}

.subtitle{
font-size:14px;
opacity:0.95;
}

.status{
display:inline-block;
background:#DCFCE7;
color:#166534;
padding:6px 14px;
border-radius:30px;
font-size:12px;
font-weight:bold;
margin-top:10px;
}

.card{
background:white;
padding:12px;
border-radius:16px;
margin-bottom:12px;
border:1px solid #E5E7EB;
}

.section-title{
font-size:17px;
font-weight:900;
margin-bottom:10px;
color:#EA580C;
}

.grid{
display:grid;
grid-template-columns:1fr 1fr;
gap:12px;
}

.info-box{
background:#FFF7ED;
padding:10px;
border-radius:12px;
}

.label{
font-size:10px;
font-weight:bold;
color:#6B7280;
margin-top:5px;
}

.value{
font-size:12px;
font-weight:700;
margin-top:2px;
}

.package-head{
font-size:15px;
font-weight:900;
margin-bottom:10px;
color:#111827;
}

table{
width:100%;
border-collapse:collapse;
margin-top:8px;
}

th{
background:#F59E0B;
color:white;
padding:9px;
font-size:12px;
text-align:left;
}

td{
padding:8px;
border-bottom:1px solid #E5E7EB;
font-size:11px;
vertical-align:top;
line-height:1.4;
}

.summary-card{
background:#EFF6FF;
padding:16px;
border-radius:18px;
border:1px solid #BFDBFE;
margin-top:12px;
}

.summary-title{
font-size:20px;
font-weight:900;
margin-bottom:16px;
color:#1D4ED8;
}

.summary-row{
display:flex;
justify-content:space-between;
margin-bottom:10px;
font-size:14px;
font-weight:700;
}

.grand{
margin-top:14px;
padding-top:14px;
border-top:2px solid #93C5FD;
font-size:22px;
font-weight:900;
color:#1E3A8A;
text-align:right;
}

.footer{
margin-top:24px;
text-align:center;
font-size:14px;
font-weight:700;
color:#16A34A;
}

</style>

</head>

<body>

<!-- 🔥 PAGE 1 -->

<div class="header">

<div class="brand">
🍲 BIG BOWL
</div>

<div class="subtitle">
Premium Catering & Food Services
</div>

<div class="status">
${order.status || "InProgress"}
</div>

</div>

<!-- 🔥 ORDER -->
<div class="card">

<div class="section-title">
Order Details
</div>

<table>

<tr>
<th>Detail</th>
<th>Value</th>
</tr>

<tr>
<td>Order ID</td>
<td>#${order.id}</td>
</tr>

<tr>
<td>Order Type</td>
<td>${order.order_type || "-"}</td>
</tr>

<tr>
<td>Transaction ID</td>
<td>${order.transaction_id || "-"}</td>
</tr>

<tr>
<td>Payment Status</td>
<td>${order.payment_status || "-"}</td>
</tr>

</table>

</div>

<!-- 🔥 EVENT + DELIVERY -->
<div class="grid">

<div class="card">

<div class="section-title">
🎉 Event Details
</div>

<div class="info-box">

<div class="label">
Date
</div>

<div class="value">
${order.event_date || "-"}
</div>

<div class="label">
Time
</div>

<div class="value">
${order.event_time || "-"}
</div>

<div class="label">
Occasion
</div>

<div class="value">
${order.event_type || "-"}
</div>

<div class="label">
Meal Type
</div>

<div class="value">
${order.meal_type || "-"}
</div>

</div>

</div>

<div class="card">

<div class="section-title">
📍 Delivery
</div>

<div class="info-box">

<div class="label">
Address
</div>

<div class="value">
${order.delivery_address || "-"}
</div>

<div class="label">
City
</div>

<div class="value">
${order.city || "-"}
</div>

<div class="label">
State
</div>

<div class="value">
${order.state || "-"}
</div>

</div>

</div>

</div>

<!-- 🔥 VEG PACKAGE -->
<div class="card">

<div class="section-title">
🌿 Veg Package
</div>

<div class="package-head">
${order.veg_package || "-"}
</div>

<table>

<tr>
<th>Plates</th>
<th>Total</th>
</tr>

<tr>
<td>${order.veg_plates || 0}</td>
<td>₹${order.veg_total || 0}</td>
</tr>

</table>

<table>

<tr>
<th style="width:150px;">
Category
</th>

<th>
Selected Items
</th>
</tr>

${vegItemsHtml}

</table>

</div>

<!-- 🔥 PAGE 2 -->
<div class="page-break"></div>

<!-- 🔥 NONVEG -->
<div class="card">

<div class="section-title">
🍗 Non-Veg Package
</div>

<div class="package-head">
${order.nonveg_package || "-"}
</div>

<table>

<tr>
<th>Plates</th>
<th>Total</th>
</tr>

<tr>
<td>${order.nonveg_plates || 0}</td>
<td>₹${order.nonveg_total || 0}</td>
</tr>

</table>

<table>

<tr>
<th style="width:150px;">
Category
</th>

<th>
Selected Items
</th>
</tr>

${nonVegItemsHtml}

</table>

</div>

<!-- 🔥 SUMMARY -->
<div class="summary-card">

<div class="summary-title">
Payment Summary
</div>

<div class="summary-row">
<span>Veg Total</span>
<span>₹${order.veg_total || 0}</span>
</div>

<div class="summary-row">
<span>Non-Veg Total</span>
<span>₹${order.nonveg_total || 0}</span>
</div>

<div class="summary-row">
<span>GST</span>
<span>₹${order.gst || 0}</span>
</div>

<div class="summary-row">
<span>Delivery Charge</span>
<span>₹${order.delivery_charge || 0}</span>
</div>

<div class="grand">
Grand Total : ₹${order.grand_total || 0}
</div>

</div>

<div class="footer">
❤️ Thank You For Choosing BIG BOWL ❤️
</div>

</body>

</html>
`;

      // 🔥 GENERATE PDF
      const { uri } =
        await Print.printToFileAsync({
          html
        });

      // 🔥 SHARE PDF
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share Invoice PDF",
        UTI: "com.adobe.pdf"
      });

    } catch (err) {

      console.log(err);

      alert(
        "Invoice share failed"
      );

    }

  }

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 40
        }}
      >

        <Text style={styles.title}>
          BIG BOWL Invoice
        </Text>

        <View style={styles.heroCard}>

          <Text style={styles.brand}>
            🍲 BIG BOWL
          </Text>

          <Text style={styles.sub}>
            Premium Catering & Food Services
          </Text>

        </View>

        <View style={styles.card}>

          <Text style={styles.heading}>
            Order #{order.id}
          </Text>

          <Text style={styles.label}>
            🎉 {order.event_type || "-"}
          </Text>

          <Text style={styles.label}>
            📍 {order.delivery_address || "-"}
          </Text>

          <Text style={styles.label}>
            💰 ₹{order.grand_total || 0}
          </Text>

          <Text style={styles.label}>
            📦 {order.status || "InProgress"}
          </Text>

        </View>

        <TouchableOpacity
          style={styles.btn}
          activeOpacity={0.9}
          onPress={downloadInvoice}
        >

          <Text style={styles.btnText}>
            ⬇ Share Invoice PDF
          </Text>

        </TouchableOpacity>

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC"
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 18,
    color: "#111827"
  },

  heroCard: {
    backgroundColor: "#F59E0B",
    padding: 26,
    borderRadius: 26,
    marginBottom: 18,
    elevation: 5
  },

  brand: {
    fontSize: 38,
    fontWeight: "900",
    color: "#fff",
    marginBottom: 8
  },

  sub: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff"
  },

  card: {
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 24,
    elevation: 4
  },

  heading: {
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 14,
    color: "#111827"
  },

  label: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
    color: "#374151"
  },

  btn: {
    backgroundColor: "#2563EB",
    paddingVertical: 18,
    borderRadius: 22,
    alignItems: "center",
    marginTop: 28,
    elevation: 5
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900"
  }

});