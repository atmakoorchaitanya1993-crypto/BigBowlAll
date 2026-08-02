import { useEffect, useState } from "react";

import {
  FaTimes,
  FaEye,
  FaSearch
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function Orders(){

const [orders,setOrders] =
useState([]);

const [filter,setFilter] =
useState("all");

const [search,setSearch] =
useState("");

const [selectedOrder,setSelectedOrder] =
useState(null);

const [modalVisible,setModalVisible] =
useState(false);

useEffect(()=>{

fetchOrders();

},[]);

// 🔥 FETCH
async function fetchOrders(){

// 🔥 ORDERS
const { data: ordersData } =
await supabase

.from("orders_users")

.select("*")

.order("created_at",{
ascending:false
});

// 🔥 ITEMS
const { data: orderItems } =
await supabase

.from("order_items")

.select(`
*,
items(*),
vendors(*)
`);

// 🔥 GROUP
const validOrders =
[
...new Set(
orderItems?.map(
i=>i.order_id
)
)
];

const grouped =
ordersData

?.filter(order =>
validOrders.includes(order.id)
)

.map(order=>{

const items =
orderItems?.filter(
i => i.order_id === order.id
) || [];

const statuses =
items.map(i=>i.status);

let finalStatus = "pending";

if(
statuses.length > 0
&&
statuses.every(
s=>s==="delivered"
)
){

finalStatus = "delivered";

}else if(
statuses.some(
s=>s==="preparing"
)
){

finalStatus = "preparing";

}

return{

...order,

status:finalStatus,

items,

itemsCount:items.length

};

});

setOrders(grouped || []);
}

// 🔥 FILTER
const filteredOrders =
orders.filter(order=>{

const searchMatch =
order.id
.toString()
.includes(search);

if(filter==="pending"){

return (
order.status==="pending"
&&
searchMatch
);

}

if(filter==="preparing"){

return (
order.status==="preparing"
&&
searchMatch
);

}

if(filter==="delivered"){

return (
order.status==="delivered"
&&
searchMatch
);

}

return searchMatch;

});

return(

<div className="
min-h-screen
bg-slate-100
p-4
">

{/* 🔥 HEADER */}
<div className="
bg-gradient-to-r
from-slate-200
to-slate-100
rounded-3xl
px-6
py-5
mb-4
flex
justify-between
items-center
shadow-sm
border
border-slate-200
">

<div>

<h1 className="
text-2xl
font-black
text-slate-700
">
Orders
</h1>

<p className="
text-xs
font-semibold
text-slate-500
mt-1
">
Admin Orders Management
</p>

</div>

<div className="
bg-white
rounded-2xl
px-5
py-3
shadow-sm
border
border-slate-200
">

<p className="
text-[11px]
font-bold
text-slate-500
">
Total Orders
</p>

<h2 className="
text-xl
font-black
text-slate-700
mt-1
">
{filteredOrders.length}
</h2>

</div>

</div>

{/* 🔥 SEARCH + FILTER */}
<div className="
flex
flex-wrap
gap-3
justify-between
items-center
mb-4
">

<div className="
flex
items-center
bg-white
rounded-2xl
px-4
py-3
shadow-sm
border
border-slate-200
w-[260px]
">

<FaSearch
className="
text-slate-400
mr-2
text-xs
"
/>

<input

type="text"

placeholder="Search Order ID"

value={search}

onChange={(e)=>
setSearch(e.target.value)
}

className="
outline-none
text-sm
w-full
bg-transparent
font-semibold
text-slate-700
"

/>

</div>

<div className="
flex
gap-2
flex-wrap
">

<FilterBtn
title="All"
active={filter==="all"}
onClick={()=>
setFilter("all")
}
/>

<FilterBtn
title="Pending"
active={filter==="pending"}
onClick={()=>
setFilter("pending")
}
/>

<FilterBtn
title="Preparing"
active={filter==="preparing"}
onClick={()=>
setFilter("preparing")
}
/>

<FilterBtn
title="Delivered"
active={filter==="delivered"}
onClick={()=>
setFilter("delivered")
}
/>

</div>

</div>

{/* 🔥 TABLE */}
<div className="
bg-white
rounded-3xl
shadow-sm
overflow-hidden
border
border-slate-200
">

<div className="
overflow-auto
max-h-[82vh]
">

<table className="
w-full
text-xs
">

<thead className="
bg-slate-100
sticky
top-0
z-10
">

<tr className="
text-slate-600
">

<th className="
py-4
px-4
text-left
font-black
">
Order
</th>

<th className="
px-4
text-left
font-black
">
Event
</th>

<th className="
px-4
text-left
font-black
">
Plates
</th>

<th className="
px-4
text-left
font-black
">
Items
</th>

<th className="
px-4
text-left
font-black
">
Amount
</th>

<th className="
px-4
text-left
font-black
">
Payment
</th>

<th className="
px-4
text-left
font-black
">
Status
</th>

<th className="
px-4
text-center
font-black
">
Action
</th>

</tr>

</thead>

<tbody>

{filteredOrders.map(order=>(

<tr
key={order.id}
className="
border-t
hover:bg-slate-50
transition
"
>

<td className="
py-4
px-4
font-black
text-slate-700
">
#{order.id}
</td>

<td className="
px-4
font-semibold
text-slate-600
">
{order.event_type}
</td>

<td className="
px-4
font-bold
text-slate-700
">

{
Number(order.veg_plates || 0)
+
Number(order.nonveg_plates || 0)
}

</td>

<td className="
px-4
font-bold
text-slate-700
">
{order.itemsCount}
</td>

<td className="
px-4
font-black
text-blue-600
">
₹{order.grand_total}
</td>

<td className="
px-4
">

<span
className={`
px-3
py-1.5
rounded-full
text-[10px]
font-black

${
order.payment_status==="paid"

?

"bg-green-100 text-green-700"

:

"bg-red-100 text-red-700"
}
`}
>

{order.payment_status}

</span>

</td>

<td className="
px-4
">

<span
className={`
px-3
py-1.5
rounded-full
text-[10px]
font-black

${
order.status==="delivered"

?

"bg-green-100 text-green-700"

:

order.status==="preparing"

?

"bg-orange-100 text-orange-700"

:

"bg-yellow-100 text-yellow-700"
}
`}
>

{order.status}

</span>

</td>

<td className="
px-4
text-center
">

<button

onClick={()=>{

setSelectedOrder(order);

setModalVisible(true);

}}

className="
bg-slate-700
hover:bg-slate-800
text-white
px-4
py-2
rounded-xl
text-[11px]
font-black
inline-flex
items-center
gap-2
transition
"
>

<FaEye size={10} />

View

</button>

</td>

</tr>

))}

</tbody>

</table>

</div>

</div>

{/* 🔥 MODAL */}
{modalVisible && selectedOrder && (

<div className="
fixed
inset-0
bg-black/40
flex
justify-center
items-center
z-50
p-5
">

<div className="
bg-white
rounded-3xl
w-full
max-w-4xl
max-h-[92vh]
overflow-auto
shadow-2xl
">

{/* 🔥 TOP */}
<div className="
flex
justify-between
items-center
bg-gradient-to-r
from-slate-100
to-blue-50
p-5
border-b
border-slate-200
sticky
top-0
z-20
">

<div>

<h2 className="
text-3xl
font-black
text-slate-700
">
Order #{selectedOrder.id}
</h2>

<p className="
text-xs
font-bold
text-slate-500
mt-1
">
Complete Order Details
</p>

</div>

<button
onClick={()=>
setModalVisible(false)
}
>

<FaTimes
size={22}
className="
text-slate-500
"
/>

</button>

</div>

<div className="p-4">

{/* 🔥 DETAILS */}
<div className="
grid
grid-cols-2
gap-3
mb-4
">

<Box
title="Event"
color="blue"
value={`
🎉 ${selectedOrder.event_type}

📅 ${selectedOrder.event_date}

⏰ ${selectedOrder.event_time}

🍽 ${selectedOrder.meal_type}
`}
/>

<Box
title="Delivery"
color="green"
value={`
📍 ${selectedOrder.delivery_address}

🏙 ${selectedOrder.city}

🌎 ${selectedOrder.state}
`}
/>

<Box
title="Payment"
color="purple"
value={`
💰 ₹${selectedOrder.grand_total}

💳 ${selectedOrder.payment_status}

🏦 ${selectedOrder.payment_release || "pending"}
`}
/>

<Box
title="Packages"
color="orange"
value={`
🥗 ${selectedOrder.veg_package}

🍗 ${selectedOrder.nonveg_package}
`}
/>

</div>

{/* 🔥 ITEMS */}
<div className="
bg-slate-50
rounded-3xl
p-4
border
border-slate-200
">

<div className="
flex
justify-between
items-center
mb-4
">

<h3 className="
text-xl
font-black
text-slate-700
">
Vendor Distributed Items
</h3>

<div className="
bg-white
px-4
py-2
rounded-xl
text-xs
font-black
text-slate-600
border
border-slate-200
">

{selectedOrder.items.length}
Items

</div>

</div>

<div className="
overflow-auto
">

<table className="
w-full
text-xs
bg-white
rounded-2xl
overflow-hidden
">

<thead className="
bg-slate-100
">

<tr className="
text-slate-600
">

<th className="
text-left
px-4
py-4
font-black
">
Item
</th>

<th className="
text-left
px-4
font-black
">
Vendor
</th>

<th className="
text-left
px-4
font-black
">
Qty
</th>

<th className="
text-left
px-4
font-black
">
Price
</th>

<th className="
text-left
px-4
font-black
">
Status
</th>

</tr>

</thead>

<tbody>

{selectedOrder.items.map(item=>(

<tr
key={item.id}
className="
border-t
hover:bg-slate-50
"
>

<td className="
px-4
py-4
font-black
text-slate-700
">
{item.items?.name}
</td>

<td className="
px-4
font-semibold
text-slate-600
">
{
item.vendors?.business_name
}
</td>

<td className="
px-4
font-black
text-slate-700
">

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

</td>

<td className="
px-4
font-black
text-blue-600
">
₹{item.price}
</td>

<td className="
px-4
">

<span
className={`
px-3
py-1.5
rounded-full
text-[10px]
font-black

${
item.status==="delivered"

?

"bg-green-100 text-green-700"

:

item.status==="preparing"

?

"bg-orange-100 text-orange-700"

:

"bg-yellow-100 text-yellow-700"
}
`}
>

{item.status}

</span>

</td>

</tr>

))}

</tbody>

</table>

</div>

</div>

</div>

</div>

</div>

)}

</div>

);

}

// 🔥 FILTER BUTTON
function FilterBtn({
title,
active,
onClick
}){

return(

<button

onClick={onClick}

className={`
px-4
py-2.5
rounded-2xl
text-xs
font-black
transition

${
active

?

"bg-slate-700 text-white"

:

"bg-white text-slate-700 border border-slate-200"
}
`}
>

{title}

</button>

);

}

// 🔥 BOX
function Box({
title,
value,
color
}){

const styles={

blue:
"from-blue-50 to-blue-100 border-blue-200",

green:
"from-green-50 to-green-100 border-green-200",

purple:
"from-purple-50 to-purple-100 border-purple-200",

orange:
"from-orange-50 to-orange-100 border-orange-200"

}

return(

<div className={`
bg-gradient-to-r
${styles[color]}
rounded-2xl
p-3
border
min-h-[120px]
`}>

<h3 className="
text-xs
font-black
text-slate-700
mb-2
">
{title}
</h3>

<p className="
text-[11px]
font-semibold
text-slate-700
whitespace-pre-line
leading-5
">
{value}
</p>

</div>

);

}