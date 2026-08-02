import {
  FaBox,
  FaMoneyBill,
  FaClipboardList,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function VendorDashboard() {

  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [earnings, setEarnings] = useState(0);

  const [editingItem, setEditingItem] = useState(null);

  const [editData, setEditData] = useState({
    name: "",
    price: "",
    category: "",
  });

  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState("all");
  const [category, setCategory] = useState("all");

  const vendor_id =
    JSON.parse(localStorage.getItem("user"))?.id;

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {

    const { data: itemsData } = await supabase
      .from("items")
      .select("*")
      .eq("vendor_id", vendor_id);

    setItems(itemsData || []);

    const { data: ordersData } = await supabase
      .from("order_items")
      .select("id, order_id, status")
      .eq("vendor_id", vendor_id);

    const groupedOrders = {};

    (ordersData || []).forEach((o) => {

      if (!groupedOrders[o.order_id]) {

        groupedOrders[o.order_id] = {
          order_id: o.order_id,
          status: o.status,
        };
      }

      if (o.status === "preparing") {
        groupedOrders[o.order_id].status =
          "preparing";
      }

      if (o.status === "pending") {
        groupedOrders[o.order_id].status =
          "pending";
      }
    });

    setOrders(Object.values(groupedOrders));

    const { data: earnData } = await supabase
      .from("earnings")
      .select("net_amount")
      .eq("vendor_id", vendor_id);

    const total =
      earnData?.reduce(
        (sum, e) => sum + e.net_amount,
        0
      ) || 0;

    setEarnings(total);
  }

  const normalize = (v) =>
    v?.toLowerCase()
      .replace(" ", "")
      .replace("_", "");

  const filteredItems = items.filter((i) => {

    const matchSearch = i.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchFood =
      foodType === "all" ||
      i.food_type === foodType;

    const matchCategory =
      category === "all" ||
      normalize(i.category) === normalize(category);

    return (
      matchSearch &&
      matchFood &&
      matchCategory
    );
  });

  // DYNAMIC COUNTS
  const totalOrders = orders.length;

  const deliveredOrders = orders.filter(
    (o) => o.status === "delivered"
  ).length;

  const preparingOrders = orders.filter(
    (o) => o.status === "preparing"
  ).length;

  const pendingOrders = orders.filter(
    (o) => o.status === "pending"
  ).length;

  async function deleteItem(id) {

    if (!confirm("Delete this item?"))
      return;

    await supabase
      .from("items")
      .delete()
      .eq("id", id);

    fetchAll();
  }

  function startEdit(item) {

    setEditingItem(item.id);

    setEditData({
      name: item.name,
      price: item.price,
      category: item.category,
    });
  }

  async function saveEdit(id) {

    await supabase
      .from("items")
      .update(editData)
      .eq("id", id);

    setEditingItem(null);

    fetchAll();
  }

  function handleLogout() {

    localStorage.removeItem("user");

    window.location.href = "/login";
  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-[#f5f7ff] via-[#f9fbff] to-[#eef4ff] p-5">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Vendor Dashboard
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your food items and orders
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-2xl shadow-md text-sm transition"
        >
          Logout
        </button>

      </div>

      {/* CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">

        <DashboardCard
          title="Orders"
          value={totalOrders}
          icon={<FaClipboardList />}
          bg="from-blue-100 to-blue-50"
          iconBg="bg-blue-500"
        />

        <DashboardCard
          title="Delivered"
          value={deliveredOrders}
          icon={<FaCheckCircle />}
          bg="from-green-100 to-green-50"
          iconBg="bg-green-500"
        />

        <DashboardCard
          title="Preparing"
          value={preparingOrders}
          icon={<FaClock />}
          bg="from-yellow-100 to-yellow-50"
          iconBg="bg-yellow-500"
        />

        <DashboardCard
          title="Pending"
          value={pendingOrders}
          icon={<FaBox />}
          bg="from-red-100 to-red-50"
          iconBg="bg-red-500"
        />

        <DashboardCard
          title="Items"
          value={items.length}
          icon={<FaBox />}
          bg="from-pink-100 to-pink-50"
          iconBg="bg-pink-500"
        />

        <DashboardCard
          title="Earnings"
          value={`₹${Math.round(earnings)}`}
          icon={<FaMoneyBill />}
          bg="from-purple-100 to-purple-50"
          iconBg="bg-purple-500"
        />

      </div>

      {/* ITEMS SECTION */}
      <div className="bg-white/90 backdrop-blur rounded-[30px] shadow-xl border border-white p-6">

        {/* TITLE */}
        <div className="flex justify-between items-center mb-6">

          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Your Items
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Manage all food items here
            </p>
          </div>

        </div>

        {/* FILTERS */}
        <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-3xl p-5 mb-7 border border-gray-100">

          <div className="flex flex-wrap gap-4">

            {/* SEARCH */}
            <div className="flex-1 min-w-[220px]">

              <input
                placeholder="🔍 Search items..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full px-4 py-3 rounded-2xl border border-blue-100 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm"
              />

            </div>

            {/* FOOD TYPE */}
            <select
              onChange={(e) =>
                setFoodType(e.target.value)
              }
              className="px-5 py-3 rounded-2xl border border-green-100 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-300 text-sm"
            >

              <option value="all">
                🥗 Veg / Non-Veg
              </option>

              <option value="veg">
                🟢 Veg
              </option>

              <option value="nonveg">
                🔴 Non-Veg
              </option>

            </select>

            {/* CATEGORY */}
            <select
              onChange={(e) =>
                setCategory(e.target.value)
              }
              className="px-5 py-3 rounded-2xl border border-purple-100 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-300 text-sm"
            >

              <option value="all">
                🍽 Category
              </option>

              <option value="starters">
                🥗 Starters
              </option>

              <option value="maincourse">
                🍛 Main Course
              </option>

              <option value="beverages">
                🥤 Beverages
              </option>

              <option value="desserts">
                🍰 Desserts
              </option>

            </select>

          </div>

        </div>

        {/* ITEMS GRID */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">

          {filteredItems.map((item) => (

            <div
              key={item.id}
              className={`
              rounded-[28px]
              overflow-hidden
              border
              shadow-md
              hover:shadow-2xl
              transition-all
              duration-300
              hover:-translate-y-1
              ${
                item.food_type === "veg"
                  ? "bg-gradient-to-br from-green-50 to-green-100 border-green-200"
                  : "bg-gradient-to-br from-red-50 to-red-100 border-red-200"
              }
              `}
            >

              {/* IMAGE */}
              <div className="relative">

                <img
                  src={
                    item.image_url ||
                    "https://via.placeholder.com/150"
                  }
                  className="w-full h-40 object-cover"
                />

                <div
                  className={`
                  absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold shadow
                  ${
                    item.food_type === "veg"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }
                  `}
                >
                  {item.food_type === "veg"
                    ? "VEG"
                    : "NON VEG"}
                </div>

              </div>

              {/* CONTENT */}
              <div className="p-4">

                {editingItem === item.id ? (

                  <>
                    <input
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          name: e.target.value,
                        })
                      }
                      className="border p-3 rounded-xl text-sm w-full mb-2"
                    />

                    <input
                      value={editData.price}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          price: e.target.value,
                        })
                      }
                      className="border p-3 rounded-xl text-sm w-full mb-3"
                    />

                    <button
                      onClick={() =>
                        saveEdit(item.id)
                      }
                      className="bg-green-500 hover:bg-green-600 text-white w-full py-3 rounded-2xl text-sm font-medium transition"
                    >
                      Save Changes
                    </button>
                  </>

                ) : (

                  <>
                    <h3 className="font-bold text-gray-800 text-base">
                      {item.name}
                    </h3>

                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      ₹{item.price}
                    </p>

                    <div className="flex justify-between mt-5">

                      <button
                        onClick={() =>
                          startEdit(item)
                        }
                        className="bg-white/70 hover:bg-white px-4 py-2 rounded-xl text-blue-600 text-sm font-medium shadow-sm transition"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          deleteItem(item.id)
                        }
                        className="bg-white/70 hover:bg-white px-4 py-2 rounded-xl text-red-500 text-sm font-medium shadow-sm transition"
                      >
                        Delete
                      </button>

                    </div>
                  </>

                )}

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

function DashboardCard({
  title,
  value,
  icon,
  bg,
  iconBg,
}) {

  return (

    <div
      className={`
      bg-gradient-to-br ${bg}
      rounded-[28px]
      p-4
      shadow-lg
      border
      border-white
      hover:scale-[1.03]
      transition
      duration-300
      `}
    >

      <div className="flex justify-between items-center">

        <div>

          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            {title}
          </p>

          <h2 className="text-2xl font-bold text-gray-800 mt-2">
            {value}
          </h2>

        </div>

        <div
          className={`${iconBg} text-white p-3 rounded-2xl shadow-lg text-lg`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
}