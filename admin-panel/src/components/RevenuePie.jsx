import { PieChart, Pie, Cell, Tooltip } from "recharts";

const data = [
 {name:"A",value:40},
 {name:"B",value:25},
 {name:"C",value:20},
 {name:"D",value:15}
];

const COLORS = ["#facc15","#86efac","#93c5fd","#fde68a"];

export default function RevenuePie(){

return(

<div className="bg-white p-5 rounded-xl shadow">

<h2 className="font-semibold mb-4">Revenue by Box Type</h2>

<PieChart width={250} height={250}>

<Pie
data={data}
cx="50%"
cy="50%"
outerRadius={80}
dataKey="value"
>

{data.map((entry,index)=>(
<Cell key={index} fill={COLORS[index % COLORS.length]} />
))}

</Pie>

<Tooltip/>

</PieChart>

</div>

)

}