import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { FaAddressCard, FaChartBar, FaCog, FaCogs, FaMoneyBill } from "react-icons/fa";

import {
FaBars,
FaHome,
FaShoppingCart,
FaUsers
} from "react-icons/fa";

export default function BigBowlSidebar(){

const [collapsed,setCollapsed] = useState(false)
const location = useLocation()

// ✅ SAFE USER FETCH
let user = null
try{
user = JSON.parse(localStorage.getItem("user"))
}catch{}

const role = user?.role || "admin"

// ✅ ADMIN MENU (FIXED PATH)
const adminMenu = [
{ name:"Dashboard", path:"/admin", icon:<FaHome/> },
{ name:"Orders", path:"/admin/orders", icon:<FaShoppingCart/> },
{ name:"Customers", path:"/admin/customers", icon:<FaUsers/> },
{ name:"Vendor Approvals", path:"/admin/vendor-approvals", icon:<FaUsers/> },
{ name:"Vendors", path:"/admin/vendors", icon:<FaUsers/> },
{ name:"Reports", path:"/admin/reports", icon:<FaChartBar/> },
{ name:"Packages", path:"/admin/packages", icon:<FaAddressCard/> },
{ name:"Settings", path:"/admin/settings", icon:<FaCog/> },
// ✅ FIXED HERE
{ name:"Payouts", path:"/admin/payouts", icon:<FaMoneyBill/> },
]

// ✅ VENDOR MENU (FIXED PATH + CASE)
const vendorMenu = [
{ name:"Dashboard", path:"/vendor", icon:<FaHome/> },
{ name:"Orders", path:"/vendor/orders", icon:<FaShoppingCart/> },
{ name:"Earnings", path:"/vendor/earnings", icon:<FaMoneyBill/> },

// ✅ FIXED HERE
{ name:"Payouts", path:"/vendor/payouts", icon:<FaAddressCard/> },
{ name:"Support", path:"/vendor/support", icon:<FaAddressCard/> },

]

// 🔥 SWITCH MENU
const menuItems = role === "admin" ? adminMenu : vendorMenu

return(
<div className={`${collapsed ? "w-20":"w-48"} bg-white shadow-lg h-screen transition-all duration-300 flex flex-col`}>

{/* HEADER */}
<div className="flex items-center justify-between p-4">

<div className="flex flex-col items-center gap-1">

<img src="/logo.png" className="w-25 h-9"/>


</div>

<button onClick={()=>setCollapsed(!collapsed)}>
<FaBars/>
</button>

</div>

{/* MENU */}
<ul className="flex flex-col gap-2 px-2 mt-4">

{menuItems.map((item)=>{

const active = location.pathname === item.path

return(
<Link key={item.name} to={item.path}>

<li
className={`flex items-center gap-3 p-3 rounded-lg text-sm cursor-pointer transition
${active
? "bg-blue-200 text-blue-700"
: "hover:bg-gray-100"
}`}
>
{item.icon}
{!collapsed && item.name}
</li>

</Link>
)

})}

</ul>

</div>
)
}