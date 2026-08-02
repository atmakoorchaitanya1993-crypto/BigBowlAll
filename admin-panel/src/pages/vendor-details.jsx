import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function VendorDetails() {

  const { id } = useParams();
  const vendor_id = Number(id);

  const [vendor, setVendor] = useState(null);
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    if (vendor_id) {
      fetchData();
    }
  }, [vendor_id]);

  async function fetchData() {

    // 🔹 Vendor
    const { data: vendorData } = await supabase
      .from("vendors")
      .select("*")
      .eq("id", vendor_id)
      .single();

    setVendor(vendorData);

    // 🔹 Items
    const { data: itemsData } = await supabase
      .from("items")
      .select("*")
      .eq("vendor_id", vendor_id);

    setItems(itemsData || []);

    // 🔹 Orders (FIXED)
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("*")
      .eq("vendor_id", vendor_id)
      .order("id", { ascending: false });

    // 🔹 Get item details
    const itemIds = orderItems?.map(o => o.item_id) || [];

    const { data: itemDetails } = await supabase
      .from("items")
      .select("id, name")
      .in("id", itemIds);

    // 🔹 Merge data
    const finalOrders = orderItems?.map(o => ({
      ...o,
      item: itemDetails?.find(i => i.id === o.item_id)
    })) || [];

    setOrders(finalOrders);

    // 🔹 Earnings
    const { data: earnData } = await supabase
      .from("earnings")
      .select("net_amount")
      .eq("vendor_id", vendor_id);

    const total =
      earnData?.reduce((sum, e) => sum + e.net_amount, 0) || 0;

    setEarnings(total);
  }

  return (
    <div className="p-4 flex flex-col gap-6">

      <h1 className="text-lg font-semibold">
        Vendor Details
      </h1>

      {/* 🔥 PROFILE */}
      {vendor && (
        <div className="bg-white p-5 rounded-xl shadow border grid grid-cols-3 gap-4 text-sm">

          <div>
            <p className="text-gray-500">Business Name</p>
            <p className="font-semibold">{vendor.business_name}</p>
          </div>

          <div>
            <p className="text-gray-500">Owner Name</p>
            <p className="font-semibold">{vendor.owner_name}</p>
          </div>

          <div>
            <p className="text-gray-500">Phone</p>
            <p className="font-semibold">{vendor.phone}</p>
          </div>

          <div>
            <p className="text-gray-500">Email</p>
            <p>{vendor.email || "-"}</p>
          </div>

          <div>
            <p className="text-gray-500">GST</p>
            <p>{vendor.gst_number || "-"}</p>
          </div>

          <div>
            <p className="text-gray-500">Address</p>
            <p>{vendor.address || "-"}</p>
          </div>

        </div>
      )}

      {/* 🔥 STATS */}
      <div className="grid grid-cols-3 gap-4">

        <div className="bg-white p-4 rounded shadow">
          <p>Total Orders</p>
          <h2 className="text-xl font-bold">{orders.length}</h2>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <p>Earnings</p>
          <h2 className="text-xl font-bold">₹{earnings}</h2>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <p>Items</p>
          <h2 className="text-xl font-bold">{items.length}</h2>
        </div>

      </div>

      {/* 🔥 ORDERS (FIXED) */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">Orders</h2>

        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">No orders</p>
        ) : (
          orders.map(o => (
            <div key={o.id} className="border-b py-2 text-sm">
              🧾 Order #{o.order_id} | {o.item?.name} | ₹{o.total_price} | {o.status}
            </div>
          ))
        )}
      </div>

      {/* 🔥 ITEMS */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">Items</h2>

        <div className="grid grid-cols-6 gap-4">

          {items.map(i => (

            <div key={i.id} className="border rounded-lg p-2">

              <img
                src={i.image_url || "https://via.placeholder.com/150"}
                className="w-full h-24 object-cover rounded mb-2"
              />

              <p className="text-xs font-medium">{i.name}</p>
              <p className="text-sm font-semibold">₹{i.price}</p>

            </div>

          ))}

        </div>
      </div>

    </div>
  );
}