import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import { supabase } from "../../lib/supabase";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";

export default function Dashboard(){

const [orders,setOrders] = useState([])

const [salesData,setSalesData] =
useState([])

const [profitData,setProfitData] =
useState([])

const [vendorRevenue,setVendorRevenue] =
useState([])

const [totalUsers,setTotalUsers] =
useState(0)

const [totalOrders,setTotalOrders] =
useState(0)

const [totalRevenue,setTotalRevenue] =
useState(0)

const [pendingOrders,setPendingOrders] =
useState(0)

const [preparingOrders,setPreparingOrders] =
useState(0)

const [deliveredOrders,setDeliveredOrders] =
useState(0)

const COLORS=[
"#60A5FA",
"#34D399",
"#FBBF24",
"#F472B6",
"#A78BFA",
"#FB923C"
]

useEffect(()=>{

fetchDashboard()

},[])

// 🔥 FETCH
async function fetchDashboard(){

// 🔥 USERS
const { count } = await supabase

.from("users")

.select("*",{
count:"exact",
head:true
})

setTotalUsers(count || 0)

// 🔥 ORDERS
const { data: ordersData } =
await supabase

.from("orders_users")

.select("*")

.order("created_at",{
ascending:false
})

setOrders(ordersData || [])

// 🔥 TOTAL REVENUE
const revenue =
ordersData?.reduce(
(sum,o)=>
sum + Number(o.grand_total || 0),
0
) || 0

setTotalRevenue(
Math.round(revenue)
)

// 🔥 ORDER ITEMS
const { data: orderItems } =
await supabase

.from("order_items")

.select("*")

// 🔥 COUNTS
const pendingUnique =
[
...new Set(
orderItems
?.filter(i=>i.status==="pending")
.map(i=>i.order_id)
)
]

const preparingUnique =
[
...new Set(
orderItems
?.filter(i=>i.status==="preparing")
.map(i=>i.order_id)
)
]

const deliveredUnique =
[
...new Set(
orderItems
?.filter(i=>i.status==="delivered")
.map(i=>i.order_id)
)
]

setPendingOrders(
pendingUnique.length
)

setPreparingOrders(
preparingUnique.length
)

setDeliveredOrders(
deliveredUnique.length
)

// 🔥 REPLACE fetchDashboard() TOTAL ORDERS CODE IN DASHBOARD

// OLD
setTotalOrders(
[
...new Set(
orderItems?.map(
i=>i.order_id
)
)
].length
)

// NEW ✅
const uniqueOrders =
[
...new Set(
orderItems?.map(
i=>i.order_id
)
)
]

setTotalOrders(
uniqueOrders.length
)
// 🔥 REVENUE GRAPH
const revenueMap = {}

ordersData?.forEach(o=>{

const day =
new Date(o.created_at)
.toLocaleDateString(
"en-US",
{ weekday:"short" }
)

revenueMap[day] =
(revenueMap[day] || 0)
+
Number(o.grand_total || 0)

})

const revenueChart =
Object.keys(revenueMap).map(day=>({

day,

revenue:revenueMap[day]

}))

setSalesData(revenueChart)

// 🔥 PROFIT GRAPH
const profitChart =
Object.keys(revenueMap).map(day=>({

day,

profit:
Math.round(
revenueMap[day] * 0.18
)

}))

setProfitData(profitChart)

// 🔥 VENDOR REVENUE
const vendorMap = {}

orderItems?.forEach(v=>{

vendorMap[v.vendor_id] =
(vendorMap[v.vendor_id] || 0)
+
Number(v.price || 0)

})

const vendorChart =
Object.keys(vendorMap)
.map(v=>({

name:"Vendor " + v,

value:vendorMap[v]

}))

setVendorRevenue(vendorChart)

}

return(

<div className="
flex
h-screen
bg-gray-100
overflow-hidden
">

<div className="
flex-1
flex
flex-col
p-3
gap-3
overflow-hidden
">

{/* 🔥 HEADER */}
<div className="
flex
justify-between
items-center
bg-white
shadow
rounded-2xl
px-4
py-3
">

<h2 className="
text-lg
font-bold
text-gray-800
">
Admin Dashboard
</h2>

<div className="
flex
items-center
gap-3
">

<FaBell className="
text-gray-600
text-lg
" />

<button
onClick={handleLogout}
className="
bg-red-500
hover:bg-red-600
text-white
px-3
py-2
rounded-xl
text-xs
font-semibold
"
>
Logout
</button>

</div>

</div>

{/* 🔥 SMALL CARDS */}
<div className="
grid
grid-cols-6
gap-3
">

<Card
title="Pending"
value={pendingOrders}
bg="bg-yellow-100"
text="text-yellow-700"
/>

<Card
title="Preparing"
value={preparingOrders}
bg="bg-orange-100"
text="text-orange-700"
/>

<Card
title="Delivered"
value={deliveredOrders}
bg="bg-green-100"
text="text-green-700"
/>

<Card
title="Orders"
value={totalOrders}
bg="bg-blue-100"
text="text-blue-700"
/>

<Card
title="Revenue"
value={`₹${totalRevenue}`}
bg="bg-purple-100"
text="text-purple-700"
/>

<Card
title="Users"
value={totalUsers}
bg="bg-pink-100"
text="text-pink-700"
/>

</div>

{/* 🔥 CHARTS */}
<div className="
grid
grid-cols-3
gap-3
h-[250px]
">

{/* 🔥 REVENUE GRAPH */}
<div className="
bg-white
rounded-2xl
shadow
p-3
">

<h3 className="
text-xs
font-bold
mb-2
text-gray-700
">
Revenue Analytics
</h3>

<ResponsiveContainer
width="100%"
height="90%"
>

<LineChart data={salesData}>

<CartesianGrid
strokeDasharray="3 3"
/>

<XAxis
dataKey="day"
fontSize={10}
/>

<YAxis fontSize={10} />

<Tooltip />

<Line
type="monotone"
dataKey="revenue"
stroke="#3B82F6"
strokeWidth={2}
/>

</LineChart>

</ResponsiveContainer>

</div>

{/* 🔥 PROFIT GRAPH */}
<div className="
bg-white
rounded-2xl
shadow
p-3
">

<h3 className="
text-xs
font-bold
mb-2
text-gray-700
">
Admin Profit
</h3>

<ResponsiveContainer
width="100%"
height="90%"
>

<BarChart data={profitData}>

<CartesianGrid
strokeDasharray="3 3"
/>

<XAxis
dataKey="day"
fontSize={10}
/>

<YAxis fontSize={10} />

<Tooltip />

<Bar
dataKey="profit"
fill="#8B5CF6"
radius={[6,6,0,0]}
/>

</BarChart>

</ResponsiveContainer>

</div>

{/* 🔥 VENDOR PIE */}
<div className="
bg-white
rounded-2xl
shadow
p-3
flex
flex-col
items-center
">

<h3 className="
text-xs
font-bold
mb-1
text-gray-700
">
Vendor Revenue
</h3>

<PieChart
width={180}
height={180}
>

<Pie
data={vendorRevenue}
dataKey="value"
nameKey="name"
outerRadius={60}
label
>

{vendorRevenue.map(
(entry,index)=>(
<Cell
key={index}
fill={
COLORS[
index % COLORS.length
]
}
/>
)
)}

</Pie>

<Tooltip />

</PieChart>

{/* 🔥 LABELS */}
<div className="
grid
grid-cols-2
gap-x-4
gap-y-1
mt-2
text-[10px]
font-semibold
">

{vendorRevenue.map(
(v,index)=>(
<div
key={index}
className="
flex
items-center
gap-1
"
>

<div
className="
w-2
h-2
rounded-full
"
style={{
backgroundColor:
COLORS[
index % COLORS.length
]
}}
/>

<span>
{v.name}
</span>

</div>
)
)}

</div>

</div>

</div>

{/* 🔥 ORDERS */}
<div className="
bg-white
rounded-2xl
shadow
p-3
flex-1
overflow-auto
">

<h3 className="
text-sm
font-bold
mb-2
text-gray-700
">
Recent Orders
</h3>

<table className="
w-full
text-xs
">

<thead className="
border-b
bg-gray-50
sticky
top-0
">

<tr>

<th className="py-2">
ID
</th>

<th>
Revenue
</th>

<th>
Payment
</th>

<th>
Status
</th>

</tr>

</thead>

<tbody>

{orders.slice(0,12).map(o=>(

<tr
key={o.id}
className="
border-t
text-center
hover:bg-gray-50
"
>

<td className="
py-2
font-semibold
">
#{o.id}
</td>

<td className="
font-bold
text-blue-600
">
₹{
Math.round(
o.grand_total || 0
)
}
</td>

<td className="
font-semibold
text-gray-700
">
{o.payment_status}
</td>

<td
className={`
font-bold

${o.status === "delivered"
? "text-green-600"

: o.status === "preparing"
? "text-orange-600"

: "text-yellow-600"
}
`}
>

{o.status}

</td>

</tr>

))}

</tbody>

</table>

</div>

</div>

</div>

)

}

function handleLogout(){

localStorage.removeItem("user")

window.location.href="/login"

}

// 🔥 CARD
function Card({
title,
value,
bg,
text
}){

return(

<div
className={`
${bg}
rounded-2xl
shadow-sm
px-3
py-3
border
`}
>

<p className="
text-[10px]
font-semibold
text-gray-600
">
{title}
</p>

<h3
className={`
text-lg
font-bold
mt-1
${text}
`}
>
{value}
</h3>

</div>

)

}