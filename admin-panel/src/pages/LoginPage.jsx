import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaGooglePlay, FaApple } from "react-icons/fa";
import { supabase } from "../../lib/supabase.jsx";
export default function LoginPage(){

const navigate = useNavigate();

const [role,setRole] = useState("admin")
const [showReset,setShowReset] = useState(false)
const [showPassword, setShowPassword] = useState(false);

const [username,setUsername] = useState("")
const [password,setPassword] = useState("")

// ✅ LOGIN FUNCTION ADDED
async function handleLogin() {

  if (!username || (!password && !showReset)) {
    alert("Username and Password are required");
    return;
  }

  try {

    // ================= ADMIN LOGIN =================
    if (role === "admin") {

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("username", username); // ✅ CORRECT (as per your image)

      console.log("ADMIN DATA:", data);

      if (error || !data || data.length === 0) {
        alert("Admin not found ❌");
        return;
      }

      const user = data[0];

      // ✅ PASSWORD CHECK
      if (user.password !== password) {
        alert("Wrong password ❌");
        return;
      }

      // ✅ ROLE CHECK
      if (user.role !== "admin") {
        alert("You are not an Admin ❌");
        return;
      }

      // ✅ SUCCESS
      localStorage.setItem("user", JSON.stringify({
        id: user.id,
        role: "admin"
      }));

      navigate("/admin");
    }

    // ================= VENDOR LOGIN =================
    else if (role === "vendor") {

      const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .eq("username", username); // ✅ CORRECT

      console.log("VENDOR DATA:", data);

      if (error || !data || data.length === 0) {
        alert("Vendor not found ❌");
        return;
      }

      const vendor = data[0];

      // ✅ PASSWORD CHECK
      if (vendor.password_hash !== password) {
        alert("Wrong password ❌");
        return;
      }

      // ✅ STATUS CHECK (VERY IMPORTANT)
      if (vendor.status !== "approved") {
        alert("Vendor not approved ❌");
        return;
      }

      // ✅ SUCCESS
      localStorage.setItem("user", JSON.stringify({
        id: vendor.id,
        role: "vendor"
      }));

      navigate("/vendor", {
        state: { vendor_id: vendor.id }
      });
    }

  } catch (err) {
    console.error(err);
    alert("Login failed ❌");
  }
}

return(

<div className="min-h-screen flex">

{/* LEFT SIDE (BRAND + BG) */}

<div className="hidden md:flex w-1/2 bg-gradient-to-br from-blue-600 via-purple-500 to-indigo-600 text-white flex-col justify-between p-10">

<div>
<h1 className="text-3xl font-bold">Big Bowl</h1>
<p className="text-sm mt-2 opacity-80">
Admin & Vendor Management Portal
</p>
</div>

<div className="flex flex-col gap-4">

<h2 className="text-xl font-semibold">
Manage your business easily 🚀
</h2>

<p className="text-sm opacity-80">
Track orders, customers, vendors and analytics all in one place.
</p>

</div>

{/* APP LINKS */}

<div className="flex flex-col gap-3">

<p className="text-sm opacity-80">
Download our apps
</p>

<div className="flex flex-col gap-2">

<button className="flex items-center gap-3 bg-black px-4 py-2 rounded-lg">
<FaGooglePlay/> Customer App (Android)
</button>

<button className="flex items-center gap-3 bg-black px-4 py-2 rounded-lg">
<FaApple/> Customer App (iOS)
</button>

<button className="flex items-center gap-3 bg-black px-4 py-2 rounded-lg">
<FaGooglePlay/> Vendor App (Android)
</button>

<button className="flex items-center gap-3 bg-black px-4 py-2 rounded-lg">
<FaApple/> Vendor App (iOS)
</button>

</div>

</div>

</div>


{/* RIGHT SIDE (LOGIN FORM) */}

<div className="flex flex-1 items-center justify-center bg-gray-50">
<div className="bg-white w-96 rounded-2xl shadow-xl p-6 flex flex-col gap-5 border border-blue-100">

{/* LOGO ABOVE TITLE */}
<div className="flex justify-center mb-2">

<img
  src="/logo.png"
  alt="Big Bowl"
  className="w-40 h-11 "
/>

</div>

{/* TITLE */}
<h2 className="text-xl font-semibold text-center">
{showReset ? "Reset Password" : "Welcome Back"}
</h2>

{/* ROLE SWITCH */}

{!showReset && (

<div className="flex bg-gray-100 rounded-lg overflow-hidden">

<button
onClick={()=>setRole("admin")}
className={`flex-1 py-2 text-sm font-medium transition
${role==="admin"
? "bg-blue-500 text-white"
: "text-gray-600"
}`}
>
Admin
</button>

<button
onClick={()=>setRole("vendor")}
className={`flex-1 py-2 text-sm font-medium transition
${role==="vendor"
? "bg-blue-500 text-white"
: "text-gray-600"
}`}
>
Vendor
</button>

</div>

)}


{/* USERNAME */}

<div className="flex items-center gap-2 border border-gray-300 rounded-lg p-2">

<FaUser className="text-gray-400"/>

<input
type="text"
placeholder="Username"
value={username}
onChange={(e)=>setUsername(e.target.value)}
className="outline-none text-sm w-full"
/>

</div>


{/* PASSWORD */}
{!showReset && (

<div className="flex items-center gap-2 border border-gray-300 rounded-lg p-2">

<FaLock className="text-gray-400"/>

<input
type={showPassword ? "text" : "password"}
placeholder="Password"
value={password}
onChange={(e)=>setPassword(e.target.value)}
className="outline-none text-sm w-full"
/>

<button
onClick={() => setShowPassword(!showPassword)}
className="text-gray-400 text-xs"
>
{showPassword ? "Hide" : "Show"}
</button>

</div>

)}


{/* BUTTON */}

<button
onClick={handleLogin}
className="bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm font-medium shadow"
>
{showReset ? "Send Reset Link" : "Login"}
</button>


{/* FORGOT */}

<div className="text-center">

{!showReset ? (

<button
onClick={()=>setShowReset(true)}
className="text-blue-500 text-sm"
>
Forgot Password?
</button>

):( 

<button
onClick={()=>setShowReset(false)}
className="text-blue-500 text-sm"
>
Back to Login
</button>

)}

</div>

</div>

</div>

</div>

)

}