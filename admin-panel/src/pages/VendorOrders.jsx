import { useEffect, useState } from "react";

import {
  FaClipboardList,
  FaCheckCircle,
  FaClock,
  FaBox,
  FaEye,
  FaTimes
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function VendorOrders(){

const [orders,setOrders] =
useState([]);

const [filteredOrders,setFilteredOrders] =
useState([]);

const [loading,setLoading] =
useState(true);

const [search,setSearch] =
useState("");

const [statusFilter,setStatusFilter] =
useState("all");

const [selectedOrder,setSelectedOrder] =
useState(null);

const [modalVisible,setModalVisible] =
useState(false);

const vendor_id =
JSON.parse(
localStorage.getItem("user")
)?.id;

useEffect(()=>{

if(vendor_id){
fetchOrders();
}

},[vendor_id]);

// FETCH
async function fetchOrders(){

setLoading(true);

// 🔥 ORDERS TABLE
const { data: ordersData } =
await supabase

.from("orders_users")

.select("*")

.order("created_at",{
ascending:false
});

// 🔥 ORDER ITEMS
const { data: orderItems } =
await supabase

.from("order_items")

.select(`
*,
items(*)
`);

// 🔥 ONLY THIS VENDOR ITEMS
const vendorOrders =
(orderItems || []).filter(
i=>i.vendor_id === vendor_id
);

const validOrderIds =
[
...new Set(
vendorOrders.map(
i=>i.order_id
)
)
];

// 🔥 GROUP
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

return{

...order,

status:finalStatus,

items

};

});

setOrders(grouped || []);
setFilteredOrders(grouped || []);

setLoading(false);

}

// FILTERS
useEffect(()=>{

let temp = [...orders];

if(search){

temp = temp.filter(order=>

order.id
.toString()
.includes(search)

);

}

if(statusFilter !== "all"){

temp = temp.filter(
o=>o.status===statusFilter
);

}

setFilteredOrders(temp);

},[
search,
statusFilter,
orders
]);

// COUNTS
const totalOrders =
orders.length;

const deliveredOrders =
orders.filter(
o=>o.status==="delivered"
).length;

const preparingOrders =
orders.filter(
o=>o.status==="preparing"
).length;

const pendingOrders =
orders.filter(
o=>o.status==="pending"
).length;

return(

<div className="
min-h-screen
bg-gradient-to-br
from-[#f5f7ff]
via-[#f9fbff]
to-[#eef4ff]
p-6
">

{/* HEADER */}
<div className="mb-6">

<h1 className="
text-3xl
font-bold
text-gray-800
">
Vendor Orders
</h1>

<p className="
text-sm
text-gray-500
mt-1
">
Manage all vendor orders
</p>

</div>

{/* CARDS */}
<div className="
grid
grid-cols-2
md:grid-cols-4
gap-4
mb-6
">

<Card
title="All Orders"
value={totalOrders}
icon={<FaClipboardList />}
bg="from-blue-100 to-blue-50"
iconBg="bg-blue-500"
/>

<Card
title="Delivered"
value={deliveredOrders}
icon={<FaCheckCircle />}
bg="from-green-100 to-green-50"
iconBg="bg-green-500"
/>

<Card
title="Preparing"
value={preparingOrders}
icon={<FaClock />}
bg="from-yellow-100 to-yellow-50"
iconBg="bg-yellow-500"
/>

<Card
title="Pending"
value={pendingOrders}
icon={<FaBox />}
bg="from-red-100 to-red-50"
iconBg="bg-red-500"
/>

</div>

{/* FILTERS */}
<div className="
bg-white
rounded-3xl
shadow-lg
p-5
mb-6
">

<div className="
flex
flex-wrap
gap-4
">

<input

placeholder="🔍 Search Order ID"

value={search}

onChange={(e)=>
setSearch(e.target.value)
}

className="
px-5
py-3
rounded-2xl
border
bg-blue-50
min-w-[250px]
"

/>

<select

value={statusFilter}

onChange={(e)=>
setStatusFilter(e.target.value)
}

className="
px-5
py-3
rounded-2xl
border
bg-purple-50
"
>

<option value="all">
All Status
</option>

<option value="pending">
Pending
</option>

<option value="preparing">
Preparing
</option>

<option value="delivered">
Delivered
</option>

</select>

</div>

</div>

{/* TABLE */}
<div className="
bg-white
rounded-3xl
shadow-xl
overflow-hidden
">

<div className="
overflow-x-auto
">

<table className="
w-full
text-sm
">

<thead className="
bg-[#eef2ff]
">

<tr>

<th className="
py-4
px-4
text-left
">
Order ID
</th>

<th className="
text-left
">
Event Details
</th>

<th className="
text-left
">
Delivery Details
</th>

<th className="
text-center
">
Total Amount
</th>

<th className="
text-center
">
Status
</th>

<th className="
text-center
">
View
</th>

</tr>

</thead>

<tbody>

{loading ? (

<tr>
<td
colSpan="6"
className="
text-center
py-10
"
>
Loading...
</td>
</tr>

) : filteredOrders.length===0 ? (

<tr>
<td
colSpan="6"
className="
text-center
py-10
text-gray-500
"
>
No orders found
</td>
</tr>

) : (

filteredOrders.map(order=>(

<tr
key={order.id}
className="
border-t
hover:bg-gray-50
"
>

{/* ORDER */}
<td className="
py-4
px-4
font-bold
text-gray-800
">
#{order.id}
</td>

{/* EVENT */}
<td className="
text-gray-700
font-medium
">
<div>
🎉 {order.event_type}
</div>

<div className="
text-xs
text-gray-500
mt-1
">
📅 {order.event_date}
</div>
</td>

{/* DELIVERY */}
<td className="
text-gray-700
font-medium
">
<div>
📍 {order.delivery_address}
</div>

<div className="
text-xs
text-gray-500
mt-1
">
{order.city},
{" "}
{order.state}
</div>
</td>

{/* AMOUNT */}
<td className="
text-center
font-bold
text-green-600
">
₹{order.grand_total}
</td>

{/* STATUS */}
<td className="
text-center
">

<span
className={`
px-3
py-1
rounded-full
text-xs
font-semibold

${
order.status==="delivered"

?

"bg-green-100 text-green-600"

:

order.status==="preparing"

?

"bg-yellow-100 text-yellow-700"

:

"bg-red-100 text-red-600"
}
`}
>

{order.status}

</span>

</td>

{/* VIEW */}
<td className="
text-center
">

<button

onClick={()=>{

setSelectedOrder(order);

setModalVisible(true);

}}

className="
bg-blue-100
hover:bg-blue-200
text-blue-600
p-2
rounded-xl
"
>

<FaEye />

</button>

</td>

</tr>

))

)}

</tbody>

</table>

</div>

</div>

{/* MODAL */}
{modalVisible && selectedOrder && (

<div className="
fixed
inset-0
bg-black/40
flex
justify-center
items-center
z-50
p-4
">

<div className="
bg-white
rounded-3xl
w-full
max-w-2xl
shadow-2xl
">

{/* TOP */}
<div className="
flex
justify-between
items-center
p-5
border-b
">

<div>

<h2 className="
text-2xl
font-bold
text-gray-800
">
Order #
{selectedOrder.id}
</h2>

<p className="
text-sm
text-gray-500
mt-1
">
Items Details
</p>

</div>

<button
onClick={()=>
setModalVisible(false)
}
>

<FaTimes
size={20}
className="
text-gray-500
"
/>

</button>

</div>

{/* GRID */}
<div className="
p-5
grid
grid-cols-2
md:grid-cols-3
gap-4
max-h-[500px]
overflow-y-auto
">

{selectedOrder.items.map(item=>(

<div
key={item.id}
className={`
rounded-2xl
p-4
border

${
item.items?.food_type==="veg"

?

"bg-green-50 border-green-100"

:

"bg-red-50 border-red-100"
}
`}
>

<div
className={`
inline-block
px-3
py-1
rounded-full
text-xs
font-bold
mb-3

${
item.items?.food_type==="veg"

?

"bg-green-100 text-green-700"

:

"bg-red-100 text-red-700"
}
`}
>

{item.items?.food_type}

</div>

<h3 className="
font-bold
text-gray-800
">
{item.items?.name}
</h3>

<p className="
text-sm
text-gray-500
mt-2
">
Plates:
{" "}
{
(item.quantity || 1)
*
(
Number(
selectedOrder.veg_plates || 0
)
+
Number(
selectedOrder.nonveg_plates || 0
)
)
}
</p>

<p className="
text-sm
text-gray-500
">
Cost:
{" "}
₹{item.price}
</p>

</div>

))}

</div>

</div>

</div>

)}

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

<div
className={`
bg-gradient-to-br
${bg}
rounded-3xl
p-5
shadow-lg
`}
>

<div className="
flex
justify-between
items-center
">

<div>

<p className="
text-xs
font-semibold
text-gray-600
uppercase
">
{title}
</p>

<h2 className="
text-3xl
font-bold
text-gray-800
mt-2
">
{value}
</h2>

</div>

<div
className={`
${iconBg}
text-white
p-4
rounded-2xl
`}
>
{icon}
</div>

</div>

</div>

);

}