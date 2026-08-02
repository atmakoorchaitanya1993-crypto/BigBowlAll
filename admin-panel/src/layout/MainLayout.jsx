import { Outlet } from "react-router-dom";
import BigBowlSidebar from "../components/BigBowlSidebar";

export default function MainLayout(){

return(

<div className="flex h-screen bg-gray-100">

<BigBowlSidebar />

<div className="flex-1 p-4 overflow-auto">

<Outlet />

</div>

</div>

)

}