import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
 {name:"Mon",sales:400},
 {name:"Tue",sales:700},
 {name:"Wed",sales:900},
 {name:"Thu",sales:1200},
 {name:"Fri",sales:1100},
 {name:"Sat",sales:1500},
 {name:"Sun",sales:2000},
];

export default function SalesChart(){

 return(

 <div className="bg-white p-5 rounded-xl shadow">

 <h2 className="font-semibold mb-4">Sales Trend</h2>

 <ResponsiveContainer width="100%" height={250}>
 <LineChart data={data}>
 <XAxis dataKey="name"/>
 <YAxis/>
 <Tooltip/>
 <Line type="monotone" dataKey="sales" stroke="#facc15"/>
 </LineChart>
 </ResponsiveContainer>

 </div>

 )
}