import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AppSettings(){

const [gst,setGst] = useState("");
const [platformFee,setPlatformFee] = useState("");
const [deliveryFee,setDeliveryFee] = useState("");
const [id,setId] = useState(null);

// 🔥 EDIT STATES
const [edit,setEdit] = useState({
  gst:false,
  platform:false,
  delivery:false
});

useEffect(()=>{
fetchSettings();
},[]);

async function fetchSettings(){

const { data } = await supabase
.from("app_settings")
.select("*")
.limit(1)
.single();

if(data){
setId(data.id);
setGst(String(data.gst));
setPlatformFee(String(data.platform_fee));
setDeliveryFee(String(data.delivery_fee));
}

}

// 🔥 SAVE SINGLE FIELD
async function saveField(type){

const payload = {
gst,
platform_fee:platformFee,
delivery_fee:deliveryFee,
updated_at:new Date()
};

await supabase
.from("app_settings")
.update(payload)
.eq("id",id);

setEdit({...edit,[type]:false});
alert("Updated ✅");
}

return(
<div style={styles.container}>

<h2 style={styles.heading}>⚙️ Payment Settings</h2>

<div style={styles.grid}>

{/* GST CARD */}
<Card
title="GST (%)"
value={gst}
onChange={setGst}
editing={edit.gst}
onEdit={()=>setEdit({...edit,gst:true})}
onSave={()=>saveField("gst")}
/>

{/* PLATFORM */}
<Card
title="Platform Fee (₹)"
value={platformFee}
onChange={setPlatformFee}
editing={edit.platform}
onEdit={()=>setEdit({...edit,platform:true})}
onSave={()=>saveField("platform")}
/>

{/* DELIVERY */}
<Card
title="Delivery Charges (₹)"
value={deliveryFee}
onChange={setDeliveryFee}
editing={edit.delivery}
onEdit={()=>setEdit({...edit,delivery:true})}
onSave={()=>saveField("delivery")}
/>

</div>

</div>
);
}


// 🔥 CARD COMPONENT
function Card({title,value,onChange,editing,onEdit,onSave}){

return(
<div style={{
...styles.card,
border: editing ? "2px solid #F4C542" : "1px solid #eee",
boxShadow: editing ? "0 4px 15px rgba(244,197,66,0.3)" : "0 2px 8px rgba(0,0,0,0.05)"
}}>

<h3 style={styles.cardTitle}>{title}</h3>

<input
value={value}
onChange={(e)=>onChange(e.target.value)}
disabled={!editing}
style={{
...styles.input,
background: editing ? "#fff" : "#f5f5f5"
}}
/>

<div style={styles.buttonRow}>

{!editing ? (
<button style={styles.editBtn} onClick={onEdit}>
Edit
</button>
) : (
<button style={styles.saveBtn} onClick={onSave}>
Save
</button>
)}

</div>

</div>
);
}


// 🎨 STYLES
const styles = {

container:{
padding:25,
background:"#f6f7fb",
minHeight:"100vh"
},

heading:{
fontSize:26,
fontWeight:"bold",
marginBottom:20,
color:"#700303"
},

grid:{
display:"grid",
gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",
gap:20
},

card:{
background:"#fff",
padding:20,
borderRadius:14,
transition:"0.3s",
display:"flex",
flexDirection:"column",
gap:10
},

cardTitle:{
fontSize:16,
fontWeight:"bold",
color:"#5f0101"
},

input:{
padding:10,
borderRadius:8,
border:"1px solid #ddd",
fontSize:14
},

buttonRow:{
display:"flex",
justifyContent:"flex-end",
marginTop:10
},

editBtn:{
background:"#E5E7EB",
border:"none",
padding:"8px 14px",
borderRadius:8,
cursor:"pointer",
fontWeight:"bold"
},

saveBtn:{
background:"#F4C542",
border:"none",
padding:"8px 14px",
borderRadius:8,
cursor:"pointer",
fontWeight:"bold"
}

};