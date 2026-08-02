import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  FaMoneyBillWave,
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle
} from "react-icons/fa";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip
} from "recharts";

import { supabase } from "../../lib/supabase";

export default function VendorEarnings(){

const [loading,setLoading] =
useState(true);

const [orders,setOrders] =
useState([]);

const vendor_id =
JSON.parse(
localStorage.getItem("user")
)?.id;

useEffect(()=>{

if(vendor_id){
fetchOrders();
}

},[vendor_id]);

// DATE FORMAT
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

// 5 May 2026

}

// FETCH ONLY DELIVERED REVENUE
async function fetchOrders(){

setLoading(true);

// ORDERS
const { data: ordersData } =
await supabase

.from("orders_users")

.select("*")

.order("created_at",{
ascending:false
});

// ORDER ITEMS
const { data: orderItems } =
await supabase

.from("order_items")

.select(`
*,
items(*)
`);

// ONLY THIS VENDOR
const vendorOrders =
(orderItems || []).filter(
i=>i.vendor_id === vendor_id
);

// VALID ORDER IDS
const validOrderIds =
[
...new Set(
vendorOrders.map(
i=>i.order_id
)
)
];

// FINAL ORDERS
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

// ✅ ONLY DELIVERED EARNINGS
let totalAmount = 0;

if(finalStatus==="delivered"){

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

}

return{

...order,

status:finalStatus,

totalAmount:
Math.round(totalAmount)

};

})

// ✅ ONLY DELIVERED ORDERS
.filter(
o=>o.status==="delivered"
);

setOrders(grouped || []);

setLoading(false);

}

// ANALYTICS
const analytics =
useMemo(()=>{

const now = new Date();

let total = 0;
let today = 0;
let week = 0;
let month = 0;

const chartMap = {};

orders.forEach(order=>{

const amount =
Math.round(
order.totalAmount || 0
);

const date =
new Date(order.created_at);

// TOTAL
total += amount;

// TODAY
if(
date.toDateString()
===
now.toDateString()
){

today += amount;

}

// WEEK
const weekStart =
new Date();

weekStart.setDate(
now.getDate() - 7
);

if(date >= weekStart){

week += amount;

}

// MONTH
if(
date.getMonth()
===
now.getMonth()

&&

date.getFullYear()
===
now.getFullYear()
){

month += amount;

}

// GRAPH
const label =
date.toLocaleDateString(
"en-IN",
{
day:"numeric",
month:"short"
}
);

if(!chartMap[label]){

chartMap[label] = 0;

}

chartMap[label] += amount;

});

const chartData =
Object.keys(chartMap)
.map(key=>({

date:key,

amount:
Math.round(
chartMap[key]
)

}));

return{

total:
Math.round(total),

today:
Math.round(today),

week:
Math.round(week),

month:
Math.round(month),

chartData,

deliveredOrders:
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
mb-4
flex-wrap
gap-3
">

<div>

<h1 className="
text-2xl
font-black
text-slate-800
">
Delivered Earnings
</h1>

<p className="
text-xs
text-slate-500
mt-1
">
Only delivered orders revenue analytics
</p>

</div>

<div className="
bg-white
rounded-2xl
shadow-md
px-4
py-3
border
">

<p className="
text-[10px]
font-black
uppercase
text-slate-500
">
Delivered Revenue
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
mb-4
">

<Card
title="Total Revenue"
value={`₹${analytics.total}`}
icon={<FaMoneyBillWave />}
bg="from-green-100 to-green-50"
iconBg="bg-green-500"
/>

<Card
title="Today"
value={`₹${analytics.today}`}
icon={<FaCalendarDay />}
bg="from-blue-100 to-blue-50"
iconBg="bg-blue-500"
/>

<Card
title="Weekly"
value={`₹${analytics.week}`}
icon={<FaCalendarWeek />}
bg="from-purple-100 to-purple-50"
iconBg="bg-purple-500"
/>

<Card
title="Monthly"
value={`₹${analytics.month}`}
icon={<FaCalendarAlt />}
bg="from-orange-100 to-orange-50"
iconBg="bg-orange-500"
/>

</div>

{/* CHART + SUMMARY */}
<div className="
grid
grid-cols-1
lg:grid-cols-3
gap-4
mb-4
">

{/* CHART */}
<div className="
lg:col-span-2
bg-white
rounded-3xl
shadow-lg
border
p-4
">

<div className="
flex
justify-between
items-center
mb-3
">

<div>

<h2 className="
text-base
font-black
text-slate-800
">
Revenue Analytics
</h2>

<p className="
text-[11px]
text-slate-500
mt-1
">
Delivered orders revenue graph
</p>

</div>

<div className="
bg-blue-50
text-blue-600
p-2
rounded-xl
">

<FaChartLine />

</div>

</div>

<div className="h-[220px]">

<ResponsiveContainer
width="100%"
height="100%"
>

<AreaChart
data={analytics.chartData}
>

<XAxis
dataKey="date"
fontSize={10}
/>

<Tooltip />

<Area
type="monotone"
dataKey="amount"
stroke="#22c55e"
fill="#bbf7d0"
/>

</AreaChart>

</ResponsiveContainer>

</div>

</div>

{/* SUMMARY */}
<div className="
bg-white
rounded-3xl
shadow-lg
border
p-4
">

<h2 className="
text-base
font-black
text-slate-800
mb-4
">
Quick Summary
</h2>

<div className="
space-y-3
">

<MiniBox
title="Delivered Orders"
value={analytics.deliveredOrders}
color="blue"
/>

<MiniBox
title="Revenue"
value={`₹${analytics.total}`}
color="green"
/>

<MiniBox
title="Avg / Order"
value={`₹${
analytics.deliveredOrders > 0

?

Math.round(
analytics.total /
analytics.deliveredOrders
)

:

0
}`}
color="purple"
/>

</div>

</div>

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
Delivered Orders Revenue
</h2>

<p className="
text-[11px]
text-slate-500
mt-1
">
Only delivered orders earnings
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

{analytics.deliveredOrders}
Delivered

</div>

</div>

{/* TABLE */}
<div className="
overflow-auto
max-h-[65vh]
">

<table className="
w-full
text-sm
">

<thead className="
bg-slate-50
sticky
top-0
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
Delivered Date
</th>

<th className="
px-4
text-left
text-xs
font-black
text-slate-700
">
Status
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
colSpan="4"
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
colSpan="4"
className="
text-center
py-10
text-slate-500
"
>
No delivered earnings found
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

<div>

<h3 className="
font-black
text-slate-700
text-sm
">
#
{order.id}
</h3>

<p className="
text-[10px]
text-slate-500
mt-1
">
{order.event_type}
</p>

</div>

</td>

{/* DATE */}
<td className="
px-4
font-semibold
text-slate-600
text-xs
">

{formatDate(
order.created_at
)}

</td>

{/* STATUS */}
<td className="
px-4
">

<span className="
inline-flex
items-center
gap-1
bg-green-100
text-green-700
px-2
py-1
rounded-full
text-[10px]
font-black
">

<FaCheckCircle size={10}/>

Delivered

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
p-4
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
text-xl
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
p-3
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

// MINI BOX
function MiniBox({
title,
value,
color
}){

const styles = {

blue:
"bg-blue-50 text-blue-600",

green:
"bg-green-50 text-green-600",

purple:
"bg-purple-50 text-purple-600"

};

return(

<div className={`
${styles[color]}
rounded-2xl
p-3
`}>

<p className="
text-[10px]
font-black
uppercase
opacity-70
">
{title}
</p>

<h3 className="
text-xl
font-black
mt-2
">
{value}
</h3>

</div>

);

}