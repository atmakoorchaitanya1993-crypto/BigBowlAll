export default function OrdersTable(){

const orders=[
{id:11245,name:"John Doe",type:"Catering",status:"Pending"},
{id:11244,name:"Sata Khan",type:"Party",status:"Preparing"},
{id:11243,name:"Amit Patel",type:"Office",status:"Delivered"},
];

return(

<div className="bg-white p-5 rounded-xl shadow">

<h2 className="font-semibold mb-4">Orders</h2>

<table className="w-full text-left">

<thead>

<tr className="text-gray-500">
<th>ID</th>
<th>Customer</th>
<th>Type</th>
<th>Status</th>
</tr>

</thead>

<tbody>

{orders.map(o=>(
<tr key={o.id} className="border-t">

<td>#{o.id}</td>
<td>{o.name}</td>
<td>{o.type}</td>
<td>{o.status}</td>

</tr>
))}

</tbody>

</table>

</div>

)

}