import { useState } from "react"

export default function Reports(){

const users = ["All","John Doe","Sarah Khan","Amit Patel"]

const [ordersUser,setOrdersUser] = useState("All")

const [salesFrom,setSalesFrom] = useState("")
const [salesTo,setSalesTo] = useState("")

const [ordersFrom,setOrdersFrom] = useState("")
const [ordersTo,setOrdersTo] = useState("")

const [revenueFrom,setRevenueFrom] = useState("")
const [revenueTo,setRevenueTo] = useState("")

const [usersFrom,setUsersFrom] = useState("")
const [usersTo,setUsersTo] = useState("")

function downloadReport(type){

const csv = [
["Report Type",type],
["Generated",new Date().toLocaleDateString()]
]

.map(r=>r.join(","))
.join("\n")

const blob = new Blob([csv],{type:"text/csv"})
const url = URL.createObjectURL(blob)

const a = document.createElement("a")
a.href = url
a.download = `${type}-report.csv`
a.click()

}

return(

<div className="flex flex-col gap-6">

<h1 className="text-xl font-bold text-gray-700">
Reports
</h1>


<div className="grid grid-cols-2 gap-5">


{/* SALES REPORT */}

<ReportCard
title="Sales Report"
header="bg-gradient-to-r from-yellow-100 to-yellow-50"
border="border-yellow-400"
>

<DateRange
from={salesFrom}
to={salesTo}
setFrom={setSalesFrom}
setTo={setSalesTo}
/>
<br>
</br>
<DownloadButton onClick={()=>downloadReport("sales")}/>

</ReportCard>



{/* ORDERS REPORT */}

<ReportCard
title="Orders Report"
header="bg-gradient-to-r from-blue-100 to-blue-50"
border="border-blue-400"
>

<select
value={ordersUser}
onChange={(e)=>setOrdersUser(e.target.value)}
className="border px-2 py-1 rounded-md text-sm w-40"
>

{users.map(u=>(
<option key={u}>{u}</option>
))}

</select>

<DateRange
from={ordersFrom}
to={ordersTo}
setFrom={setOrdersFrom}
setTo={setOrdersTo}
/>

<DownloadButton onClick={()=>downloadReport("orders")}/>

</ReportCard>



{/* REVENUE REPORT */}

<ReportCard
title="Revenue Report"
header="bg-gradient-to-r from-green-100 to-green-50"
border="border-green-400"
>

<DateRange
from={revenueFrom}
to={revenueTo}
setFrom={setRevenueFrom}
setTo={setRevenueTo}
/>

<DownloadButton onClick={()=>downloadReport("revenue")}/>

</ReportCard>



{/* USERS REPORT */}

<ReportCard
title="Users Report"
header="bg-gradient-to-r from-purple-100 to-purple-50"
border="border-purple-400"
>

<DateRange
from={usersFrom}
to={usersTo}
setFrom={setUsersFrom}
setTo={setUsersTo}
/>

<DownloadButton onClick={()=>downloadReport("users")}/>

</ReportCard>


</div>

</div>

)

}



function ReportCard({title,children,header,border}){

return(

<div className={`bg-white rounded-lg shadow-sm border-2 ${border} hover:shadow-md transition`}>

<div className={`${header} px-4 py-2 rounded-t-lg`}>

<h3 className="font-semibold text-sm text-gray-700">
{title}
</h3>

</div>

<div className="p-4 flex flex-col gap-3 items-center">

{children}

</div>

</div>

)

}



function DateRange({from,to,setFrom,setTo}){

return(

<div className="flex items-center gap-4">

<div className="flex flex-col">

<label className="text-xs font-semibold text-gray-600">
From
</label>

<input
type="date"
value={from}
onChange={(e)=>setFrom(e.target.value)}
className="border px-2 py-1 rounded-md text-sm"
/>

</div>

<div className="flex flex-col">

<label className="text-xs font-semibold text-gray-600">
To
</label>

<input
type="date"
value={to}
onChange={(e)=>setTo(e.target.value)}
className="border px-2 py-1 rounded-md text-sm"
/>

</div>

</div>

)

}



function DownloadButton({onClick}){

return(

<div className="flex justify-center mt-2">

<button
onClick={onClick}
className="bg-blue-200 hover:bg-blue-500 text-black font-semibold px-4 py-1.5 rounded-full text-sm shadow transition"
>

Download Report

</button>

</div>

)

}