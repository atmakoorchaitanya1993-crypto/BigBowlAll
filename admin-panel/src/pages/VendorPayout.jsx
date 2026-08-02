import {
useEffect,
useMemo,
useState
} from "react";

import {
FaMoneyBillWave,
FaCheckCircle,
FaClock,
FaWallet
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function VendorPayouts(){

const [loading,setLoading] =
useState(true);

const [orders,setOrders] =
useState([]);

const vendor_id =
JSON.parse(
localStorage.getItem("user")
)?.id;

// DATE
function formatDate(dateString){

const date =
new Date(dateString);

return date.toLocaleDateString(
"en-GB",
{
day:"numeric",
month:"long",
year:"numeric"
}
);

}

// FETCH
useEffect(()=>{

if(vendor_id){
fetchOrders();
}

},[vendor_id]);

async function fetchOrders(){

setLoading(true);

// ✅ SAME AS EARNINGS PAGE
const { data: ordersData } =
await supabase

.from("orders_users")

.select("*")

.order("created_at",{
ascending:false
});

// ✅ ORDER ITEMS
const { data: orderItems } =
await supabase

.from("order_items")

.select(`
*,
items(*)
`);

// ✅ ONLY THIS VENDOR
const vendorOrders =
(orderItems || []).filter(
i=>i.vendor_id === vendor_id
);

// ✅ VALID ORDER IDS
const validOrderIds =
[
...new Set(
vendorOrders.map(
i=>i.order_id
)
)
];

// ✅ FINAL ORDERS
const grouped =
ordersData

?.filter(order =>
validOrderIds.includes(order.id)
)

.map(order=>{

const items =
vendorOrders.filter(
i=>i.order_id === order.id
);

// STATUS
const statuses =
items.map(i=>i.status);

let finalStatus =
"pending";

if(
statuses.length > 0
&&
statuses.every(
s=>s==="delivered"
)
){

finalStatus =
"delivered";

}else if(
statuses.some(
s=>s==="preparing"
)
){

finalStatus =
"preparing";

}

// ✅ ONLY DELIVERED
if(finalStatus!=="delivered"){
return null;
}

// ✅ SAME REVENUE CALCULATION
// AS EARNINGS PAGE
let totalAmount = 0;

items.forEach(item=>{

const plates =
(item.quantity || 1)
*
(
Number(order.veg_plates || 0)
+
Number(order.nonveg_plates || 0)
);

const itemPrice =
Number(
item.price ||
item.items?.price ||
0
);

totalAmount +=
plates * itemPrice;

});

// ✅ PAYMENT STATUS
const paymentStatus =
order.payment_release === "paid"

?

"paid"

:

"pending";

return{

...order,

status:finalStatus,

paymentStatus,

totalAmount:
Math.round(totalAmount)

};

})

.filter(Boolean);

setOrders(grouped || []);

setLoading(false);

}

// ANALYTICS
const analytics =
useMemo(()=>{

let total = 0;
let paid = 0;
let pending = 0;

let paidOrders = 0;
let pendingOrders = 0;

orders.forEach(order=>{

const amount =
Number(
order.totalAmount || 0
);

total += amount;

if(order.paymentStatus==="paid"){

paid += amount;
paidOrders += 1;

}else{

pending += amount;
pendingOrders += 1;

}

});

return{

total:
Math.round(total),

paid:
Math.round(paid),

pending:
Math.round(pending),

paidOrders,

pendingOrders,

orders:
orders.length

};

},[orders]);

return(

<div className="
min-h-screen
bg-gradient-to-br
from-[#f6f8ff]
via-[#f9fbff]
to-[#eef4ff]
p-4
">

{/* HEADER */}
<div className="
flex
justify-between
items-center
mb-5
flex-wrap
gap-3
">

<div>

<h1 className="
text-2xl
font-black
text-slate-800
">
Vendor Payouts
</h1>

<p className="
text-xs
text-slate-500
mt-1
">
Delivered orders payment details
</p>

</div>

<div className="
bg-white
rounded-2xl
shadow-md
border
px-4
py-3
">

<p className="
text-[10px]
font-black
uppercase
text-slate-500
">
Total Revenue
</p>

<h2 className="
text-2xl
font-black
text-green-600
mt-1
">
₹{analytics.total}
</h2>

</div>

</div>

{/* CARDS */}
<div className="
grid
grid-cols-2
lg:grid-cols-4
gap-3
mb-5
">

<Card
title="Total Revenue"
value={`₹${analytics.total}`}
icon={<FaMoneyBillWave />}
bg="from-green-100 to-green-50"
iconBg="bg-green-500"
/>

<Card
title="Received"
value={`₹${analytics.paid}`}
icon={<FaCheckCircle />}
bg="from-blue-100 to-blue-50"
iconBg="bg-blue-500"
/>

<Card
title="Pending"
value={`₹${analytics.pending}`}
icon={<FaClock />}
bg="from-red-100 to-red-50"
iconBg="bg-red-500"
/>

<Card
title="Paid Orders"
value={analytics.paidOrders}
icon={<FaWallet />}
bg="from-purple-100 to-purple-50"
iconBg="bg-purple-500"
/>

</div>

{/* TABLE */}
<div className="
bg-white
rounded-3xl
shadow-xl
border
overflow-hidden
">

{/* TOP */}
<div className="
flex
justify-between
items-center
p-4
border-b
">

<div>

<h2 className="
text-base
font-black
text-slate-800
">
Delivered Orders Payouts
</h2>

<p className="
text-[11px]
text-slate-500
mt-1
">
Payment released orders
</p>

</div>

<div className="
bg-green-50
text-green-600
px-3
py-1.5
rounded-xl
text-xs
font-black
">

{analytics.orders}
Orders

</div>

</div>

{/* TABLE */}
<div className="
overflow-auto
max-h-[75vh]
">

<table className="
w-full
text-sm
">

<thead className="
bg-slate-50
sticky
top-0
z-10
">

<tr>

<th className="
py-3
px-4
text-left
text-xs
font-black
text-slate-700
">
Order
</th>

<th className="
px-4
text-left
text-xs
font-black
text-slate-700
">
Event
</th>

<th className="
px-4
text-left
text-xs
font-black
text-slate-700
">
Delivered Date
</th>

<th className="
px-4
text-left
text-xs
font-black
text-slate-700
">
Payment Status
</th>

<th className="
px-4
text-left
text-xs
font-black
text-slate-700
">
Revenue
</th>

</tr>

</thead>

<tbody>

{loading ? (

<tr>

<td
colSpan="5"
className="
text-center
py-10
text-slate-500
"
>
Loading...
</td>

</tr>

) : orders.length===0 ? (

<tr>

<td
colSpan="5"
className="
text-center
py-10
text-slate-500
"
>
No payouts found
</td>

</tr>

) : (

orders.map(order=>(

<tr
key={order.id}
className="
border-t
hover:bg-slate-50
transition
"
>

{/* ORDER */}
<td className="
py-3
px-4
">

<h3 className="
font-black
text-slate-700
text-sm
">
#
{order.id}
</h3>

</td>

{/* EVENT */}
<td className="
px-4
text-xs
font-semibold
text-slate-600
">

{order.event_type}

</td>

{/* DATE */}
<td className="
px-4
text-xs
font-semibold
text-slate-600
">

{formatDate(
order.created_at
)}

</td>

{/* STATUS */}
<td className="
px-4
">

<span
className={`
inline-flex
items-center
gap-1
px-3
py-1
rounded-full
text-[10px]
font-black

${
order.paymentStatus==="paid"

?

"bg-green-100 text-green-700"

:

"bg-red-100 text-red-700"
}
`}
>

{
order.paymentStatus==="paid"

?

"Paid"

:

"Pending"
}

</span>

</td>

{/* REVENUE */}
<td className="
px-4
">

<h3 className="
text-base
font-black
text-green-600
">
₹{order.totalAmount}
</h3>

</td>

</tr>

))

)}

</tbody>

</table>

</div>

</div>

</div>

);

}

// CARD
function Card({
title,
value,
icon,
bg,
iconBg
}){

return(

<div className={`
bg-gradient-to-br
${bg}
rounded-2xl
p-3
shadow-md
border
`}>

<div className="
flex
justify-between
items-center
">

<div>

<p className="
text-[10px]
font-black
uppercase
text-slate-600
">
{title}
</p>

<h2 className="
text-lg
font-black
text-slate-800
mt-2
">
{value}
</h2>

</div>

<div className={`
${iconBg}
text-white
p-2.5
rounded-xl
shadow
text-sm
`}>

{icon}

</div>

</div>

</div>

);

}