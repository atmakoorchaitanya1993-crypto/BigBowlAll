import { Link } from "react-router-dom";
import { FaHome, FaShoppingCart } from "react-icons/fa";

export default function Sidebar(){

return(

<div className="w-60 bg-white shadow-lg p-5">

<h1 className="text-lg font-semibold mb-8">
Admin Panel
</h1>

<ul className="space-y-3 text-sm">

<Link to="/">

<li className="flex items-center gap-3 p-2 rounded hover:bg-yellow-100">
<FaHome/> Dashboard
</li>

</Link>

<Link to="/orders">

<li className="flex items-center gap-3 p-2 rounded hover:bg-yellow-100">
<FaShoppingCart/> Orders
</li>

</Link>

</ul>

</div>

)

}