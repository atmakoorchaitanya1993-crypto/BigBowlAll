import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { FaChevronDown } from "react-icons/fa";

export default function Packages(){

const [category,setCategory] = useState("Catering")
const [vendors,setVendors] = useState([])
const [items,setItems] = useState([])
const [packages,setPackages] = useState([])
const [packageDetails,setPackageDetails] = useState({})

const [selectedItems,setSelectedItems] = useState([])
const [itemCategory,setItemCategory] = useState("all")
const [foodType,setFoodType] = useState("all")
const [rules,setRules] = useState({})
const [packagePrice,setPackagePrice] = useState("")
const [packageName,setPackageName] = useState("")
const [openPackage,setOpenPackage] = useState(null)

const [editingPackage,setEditingPackage] = useState(null) // ✅ NEW

useEffect(()=>{
fetchVendors()
fetchPackages()
},[category])

// 🔹 Vendors
async function fetchVendors(){
const { data } = await supabase
.from("vendors")
.select("*")
.eq("status","approved")
setVendors(data || [])
}

// 🔹 Load Package Details
async function loadPackageDetails(packagesData){

let result = {}

for(let p of packagesData){

const { data:pkgItems } = await supabase
.from("package_items")
.select("*")
.eq("package_id", p.id)

let itemsWithNames = []

for(let pi of (pkgItems || [])){
const { data:item } = await supabase
.from("items")
.select("name")
.eq("id", pi.item_id)
.single()

itemsWithNames.push({
...pi,
items:item || {}
})
}

const { data:rulesData } = await supabase
.from("package_rules")
.select("*")
.eq("package_id", p.id)

result[p.id] = {
items: itemsWithNames,
rules: rulesData || []
}
}

setPackageDetails(result)
}

// 🔹 Packages
async function fetchPackages(){

const { data } = await supabase
.from("packages")
.select("*")

const filtered = (data || []).filter(
p => (p.category || "").toLowerCase().trim() === category.toLowerCase().trim()
)

setPackages(filtered)

if(filtered.length > 0){
await loadPackageDetails(filtered)
}else{
setPackageDetails({})
}
}

// 🔹 Items
async function fetchItems(vendorId){
const { data } = await supabase
.from("items")
.select("*")
.eq("vendor_id", vendorId)
setItems(data || [])
}

// 🔥 TOGGLE ADD/REMOVE (UNDO FIX)
function addItem(item){

const exists = selectedItems.find(i=>i.id===item.id)

if(exists){
setSelectedItems(selectedItems.filter(i=>i.id!==item.id))
}else{
setSelectedItems([
...selectedItems,
{...item, customer_price:item.price, quantity:1}
])
}
}

// 🔹 Update Item
function updateItem(index,key,value){
let temp=[...selectedItems]
temp[index][key]=Number(value)
setSelectedItems(temp)
}

// 🔹 Remove Item
function removeItem(index){
let temp=[...selectedItems]
temp.splice(index,1)
setSelectedItems(temp)
}

// 🔥 EDIT FUNCTION
function startEdit(p){

const details = packageDetails[p.id] || {}

setEditingPackage(p.id)

setPackageName(p.name)
setPackagePrice(p.price)

setSelectedItems(
(details.items || []).map(i=>({
id: i.item_id,
name: i.items?.name,
price: i.vendor_price,
customer_price: i.customer_price,
quantity: i.quantity,
vendor_id: i.vendor_id,
food_type: i.food_type
}))
)

let ruleObj = {}
details.rules?.forEach(r=>{
ruleObj[r.category] = r.max_select
})

setRules(ruleObj)
}

// 🔥 SAVE / UPDATE
async function savePackage(){

if(!packageName) return alert("Enter package name")
if(selectedItems.length===0) return alert("Add items")

let pkg

if(editingPackage){

// UPDATE
const { data, error } = await supabase
.from("packages")
.update({
name:packageName,
price:Number(packagePrice || 0)
})
.eq("id", editingPackage)
.select()
.single()

if(error) return alert("Update failed")

pkg = data

await supabase.from("package_items").delete().eq("package_id", pkg.id)
await supabase.from("package_rules").delete().eq("package_id", pkg.id)

}else{

// CREATE
const { data, error } = await supabase
.from("packages")
.insert({
name:packageName,
category: category.toLowerCase().trim(),
price:Number(packagePrice || 0)
})
.select()
.single()

if(error) return alert("Save failed")

pkg = data
}

// insert items
for(let i of selectedItems){
await supabase.from("package_items").insert({
package_id: pkg.id,
item_id: i.id,
vendor_id: i.vendor_id,
vendor_price: i.price,
customer_price: i.customer_price,
quantity: i.quantity,
food_type: i.food_type
})
}

// insert rules
const validRules = Object.entries(rules)
.filter(([_,v])=>Number(v)>0)
.map(([k,v])=>({
package_id: pkg.id,
category:k,
max_select:Number(v)
}))

if(validRules.length>0){
await supabase.from("package_rules").insert(validRules)
}

alert("✅ Saved")

// RESET
setEditingPackage(null)
setSelectedItems([])
setPackageName("")
setPackagePrice("")
setRules({})

fetchPackages()
}

// 🔹 Delete
async function deletePackage(id){
await supabase.from("package_items").delete().eq("package_id", id)
await supabase.from("packages").delete().eq("id", id)
fetchPackages()
}

const normalize = (v)=>v?.toLowerCase().replace("_","").replace(" ","")
const categories = ["starters","maincourse","beverages","desserts","snacks"]

return(

<div className="flex gap-6 p-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">

{/* LEFT (UNCHANGED) */}
<div className="w-2/3 flex flex-col gap-5">

<h1 className="text-2xl font-bold text-gray-800">
Create Package
</h1>

<div className="flex gap-3">
{["Catering","Party","Meal","Snack"].map(c=>(
<button
key={c}
onClick={()=>setCategory(c)}
className={`px-4 py-2 rounded-full text-sm shadow
${category===c
? "bg-blue-500 text-white"
: "bg-white border hover:bg-gray-100"}`}
>
{c}
</button>
))}
</div>

<input
placeholder="Package Name"
className="border p-2 rounded w-1/2 shadow-sm"
value={packageName}
onChange={(e)=>setPackageName(e.target.value)}
/>

<div className="flex gap-4">

<select onChange={(e)=>fetchItems(e.target.value)} className="border p-2 rounded">
<option>Select Vendor</option>
{vendors.map(v=>(
<option key={v.id} value={v.id}>{v.business_name}</option>
))}
</select>

<select onChange={(e)=>setItemCategory(e.target.value)} className="border p-2 rounded">
<option value="all">All Categories</option>
<option value="starters">Starters</option>
<option value="maincourse">Main Course</option>
<option value="beverages">Beverages</option>
<option value="desserts">Desserts</option>
<option value="snacks">Snacks</option>
</select>

<select onChange={(e)=>setFoodType(e.target.value)} className="border p-2 rounded">
<option value="all">Veg/NonVeg</option>
<option value="veg">Veg</option>
<option value="nonveg">Non-Veg</option>
</select>

</div>

{/* ITEMS */}
{categories.map(cat=>{

const filtered = items.filter(i =>
normalize(i.category) === normalize(cat) &&
(itemCategory==="all" || normalize(i.category)===normalize(itemCategory)) &&
(foodType==="all" || i.food_type===foodType)
)

if(filtered.length===0) return null

return(
<div key={cat}>

<h3 className="font-semibold text-gray-700 capitalize">{cat}</h3>

<div className="grid grid-cols-4 gap-3">

{filtered.map(i=>{

const added = selectedItems.find(si => si.id === i.id)

return(
<div key={i.id}
className={`p-3 rounded-xl shadow border text-center transition
${i.food_type==="veg"
? "bg-green-50 border-green-200"
: "bg-red-50 border-red-200"}`}>

<img src={i.image_url} className="h-20 w-full object-cover rounded mb-2"/>

<p className="text-sm font-semibold">{i.name}</p>
<p className="text-xs text-gray-500 mb-2">₹{i.price}</p>

{added ? (
<button onClick={()=>addItem(i)} className="bg-green-500 text-white text-xs px-3 py-1 rounded-full">
Added ✓
</button>
) : (
<button onClick={()=>addItem(i)} className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
Add
</button>
)}

</div>
)
})}

</div>
</div>
)
})}

<div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl shadow">

<h3 className="text-orange-600 font-semibold mb-2">
🎯 Number of Choices
</h3>

{categories.map(cat=>(
<div key={cat} className="flex justify-between mb-2">

<p className="text-sm capitalize">{cat}</p>

<input
type="number"
value={rules[cat] || ""}
onChange={(e)=>setRules({...rules,[cat]:e.target.value})}
className="border rounded px-2 w-20"
/>

</div>
))}

</div>

<input
placeholder="Package Price"
value={packagePrice}
onChange={(e)=>setPackagePrice(e.target.value)}
className="border p-2 w-40 rounded"
/>

<button onClick={savePackage} className="bg-green-500 text-white py-2 rounded shadow">
Save Package
</button>

</div>

{/* RIGHT (UNCHANGED UI) */}
<div className="w-1/3 bg-white p-6 rounded-2xl shadow-xl">

<h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
📦 Packages
</h2>

{packages.map(p=>{

const details = packageDetails[p.id] || {}

return(

<div key={p.id} className="mb-6 rounded-2xl overflow-hidden shadow-lg border">

<div
onClick={()=>setOpenPackage(openPackage===p.id?null:p.id)}
className="flex justify-between items-center p-5 cursor-pointer 
bg-gradient-to-r from-gray-50 to-gray-100 hover:shadow-md"
>

<div>
<p className="font-bold text-xl text-gray-800">{p.name}</p>
<p className="text-green-600 font-bold text-lg mt-1">₹{p.price}</p>
</div>

<FaChevronDown className="text-gray-500 text-lg"/>
</div>

{openPackage===p.id && (

<div className="p-5 bg-white">

<div className="grid grid-cols-3 gap-2 mb-5">
{details.items?.map(i=>(
<div key={i.id} className="px-2 py-2 rounded-lg text-center text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
{i.items?.name}
</div>
))}
</div>
<div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl shadow-inner mb-3">

<h4 className="text-lg font-bold text-blue-700 mb-4 text-center">
🎯 Choose Options
</h4>

<div className="grid grid-cols-2 gap-3">

{details.rules?.filter(r=>r.max_select>0).map(r=>(
<div
key={r.id}
className="bg-white rounded-lg p-3 shadow text-center border"
>

<p className="text-sm font-semibold capitalize text-gray-700">
{r.category}
</p>

<p className="text-blue-600 font-bold text-lg mt-1">
{r.max_select}
</p>

<p className="text-xs text-gray-500">
Items Allowed
</p>

</div>
))}

</div>

</div>

<button onClick={()=>startEdit(p)} className="text-blue-500 text-sm mt-3 mr-3">
Edit
</button>

<button onClick={()=>deletePackage(p.id)} className="text-red-500 text-sm mt-3">
Delete Package
</button>

</div>

)}

</div>
)
})}

</div>

</div>
)
}