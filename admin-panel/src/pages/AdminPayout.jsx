import { useEffect, useMemo, useState } from "react";

import {
  FaSearch,
  FaStore,
  FaWallet,
  FaEye,
  FaTimes,
  FaMoneyBillWave,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function VendorPayouts() {

  const [vendors, setVendors] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [selectedVendor, setSelectedVendor] =
    useState(null);

  const [showModal, setShowModal] =
    useState(false);

  useEffect(() => {

    fetchData();

  }, []);

  // FETCH
  async function fetchData() {

    try {

      setLoading(true);

      // ✅ VENDORS
      const {
        data: vendorsData
      } = await supabase

        .from("vendors")

        .select("*")

        .eq("status","approved");

      // ✅ ORDER ITEMS
      const {
        data: orderItems
      } = await supabase

        .from("order_items")

        .select(`
          *,
          items(*)
        `);

      // ✅ ORDERS
      const {
        data: ordersData
      } = await supabase

        .from("orders_users")

        .select("*");

      // ✅ PAYOUTS
      const {
        data: payouts
      } = await supabase

        .from("payouts")

        .select("*");

      // ✅ FINAL
      const merged =
        vendorsData?.map(vendor => {

          // THIS VENDOR ITEMS
          const vendorItems =
            (orderItems || []).filter(
              i =>
                i.vendor_id === vendor.id
            );

          // VALID ORDER IDS
          const validOrderIds =
            [
              ...new Set(
                vendorItems.map(
                  i => i.order_id
                )
              )
            ];

          // DELIVERED ORDERS ONLY
          const deliveredOrders =
            (ordersData || [])

              .filter(order =>
                validOrderIds.includes(order.id)
              )

              .map(order => {

                const items =
                  vendorItems.filter(
                    i =>
                      i.order_id === order.id
                  );

                // STATUS
                const statuses =
                  items.map(i=>i.status);

                const delivered =
                  statuses.length > 0
                  &&
                  statuses.every(
                    s=>s==="delivered"
                  );

                if(!delivered){
                  return null;
                }

                // ✅ CORRECT REVENUE
                let revenue = 0;

                items.forEach(item => {

                  const plates =
                    (item.quantity || 1)
                    *
                    (
                      Number(order.veg_plates || 0)
                      +
                      Number(order.nonveg_plates || 0)
                    );

                  const itemPrice =
                    Number(
                      item.price ||
                      item.items?.price ||
                      0
                    );

                  revenue +=
                    plates * itemPrice;

                });

                return {

                  orderId:
                    order.id,

                  event:
                    order.event_type,

                  plates:
                    Number(order.veg_plates || 0)
                    +
                    Number(order.nonveg_plates || 0),

                  revenue:
                    Math.round(revenue),

                  status:
                    "delivered"

                };

              })

              .filter(Boolean);

          // TOTALS
          const vendorRevenue =
            deliveredOrders.reduce(
              (s,o)=>
                s + o.revenue,
              0
            );

          const paid =
            (payouts || [])

              .filter(
                p =>
                  p.vendor_id === vendor.id
              )

              .reduce(
                (s,p)=>
                  s +
                  Number(
                    p.amount || 0
                  ),
                0
              );

          const pending =
            vendorRevenue - paid;

          return {

            ...vendor,

            totalOrders:
              deliveredOrders.length,

            vendorRevenue:
              Math.round(vendorRevenue),

            paid:
              Math.round(paid),

            pending:
              Math.round(pending),

            weeklyRevenue:
              Math.round(
                vendorRevenue / 4
              ),

            orderList:
              deliveredOrders

          };

        });

      setVendors(merged || []);

    } catch(err){

      console.log(err);

    } finally {

      setLoading(false);

    }

  }

  // PAY
  async function payVendor(vendor){

    if(vendor.pending <= 0){

      alert("No pending payout");

      return;

    }

    await supabase

      .from("payouts")

      .insert([{

        vendor_id: vendor.id,

        amount: vendor.pending,

        status: "paid",

        reference:
          `PAY-${Date.now()}`

      }]);

    alert(
      `₹${vendor.pending} paid`
    );

    fetchData();

  }

  // FILTER
  const filtered =
    useMemo(()=>{

      return vendors.filter(v =>

        (v.business_name || "")
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )

      );

    },[
      vendors,
      search
    ]);

  // TOTALS
  const totals =
    useMemo(()=>{

      return {

        revenue:
          filtered.reduce(
            (s,v)=>
              s + v.vendorRevenue,
            0
          ),

        paid:
          filtered.reduce(
            (s,v)=>
              s + v.paid,
            0
          ),

        pending:
          filtered.reduce(
            (s,v)=>
              s + v.pending,
            0
          )

      };

    },[filtered]);

  return (

    <div className="
      min-h-screen
      bg-[#F4F7FB]
      p-4
      flex
      flex-col
      gap-4
    ">

      {/* HEADER */}
      <div className="
        bg-white
        rounded-3xl
        border
        p-4
        flex
        flex-col
        md:flex-row
        justify-between
        gap-3
      ">

        <div>

          <h1 className="
            text-xl
            font-bold
            text-slate-700
          ">
            Vendor Payouts
          </h1>

          <p className="
            text-xs
            text-slate-400
            mt-1
          ">
            Delivered orders revenue
          </p>

        </div>

        {/* SEARCH */}
        <div className="
          bg-slate-50
          border
          rounded-2xl
          px-3
          py-2.5
          flex
          items-center
          gap-2
          w-full
          md:w-[250px]
        ">

          <FaSearch className="
            text-slate-400
            text-xs
          " />

          <input

            placeholder="Search vendor"

            value={search}

            onChange={(e)=>
              setSearch(e.target.value)
            }

            className="
              outline-none
              text-sm
              bg-transparent
              w-full
            "
          />

        </div>

      </div>

      {/* CARDS */}
      <div className="
        grid
        grid-cols-3
        gap-3
      ">

        <Card
          title="Revenue"
          value={`₹${totals.revenue}`}
          color="green"
          icon={<FaMoneyBillWave />}
        />

        <Card
          title="Paid"
          value={`₹${totals.paid}`}
          color="blue"
          icon={<FaCheckCircle />}
        />

        <Card
          title="Pending"
          value={`₹${totals.pending}`}
          color="orange"
          icon={<FaClock />}
        />

      </div>

      {/* TABLE */}
      <div className="
        bg-white
        rounded-3xl
        border
        overflow-hidden
      ">

        {/* HEAD */}
        <div className="
          hidden
          md:grid
          grid-cols-6
          gap-3
          px-4
          py-3
          bg-slate-50
          border-b
          text-[11px]
          font-bold
          text-slate-500
        ">

          <div>Vendor</div>
          <div>Orders</div>
          <div>Revenue</div>
          <div>Paid</div>
          <div>Pending</div>
          <div>Actions</div>

        </div>

        {/* BODY */}
        {loading ? (

          <div className="
            p-5
            text-sm
            text-slate-500
          ">
            Loading...
          </div>

        ) : (

          filtered.map(vendor => (

            <div

              key={vendor.id}

              className="
                grid
                md:grid-cols-6
                gap-3
                px-4
                py-4
                border-b
                items-center
                hover:bg-slate-50
              "
            >

              {/* VENDOR */}
              <div className="
                flex
                items-center
                gap-3
              ">

                <div className="
                  w-10
                  h-10
                  rounded-xl
                  bg-cyan-100
                  text-cyan-700
                  flex
                  items-center
                  justify-center
                ">

                  <FaStore />

                </div>

                <div>

                  <h2 className="
                    text-sm
                    font-bold
                    text-slate-700
                  ">
                    {vendor.business_name}
                  </h2>

                  <p className="
                    text-[11px]
                    text-slate-400
                  ">
                    {vendor.owner_name}
                  </p>

                </div>

              </div>

              <div className="
                font-bold
                text-slate-700
              ">
                {vendor.totalOrders}
              </div>

              <div className="
                font-bold
                text-green-700
              ">
                ₹{vendor.vendorRevenue}
              </div>

              <div className="
                font-bold
                text-blue-700
              ">
                ₹{vendor.paid}
              </div>

              <div>

                <span className="
                  bg-orange-100
                  text-orange-700
                  px-2.5
                  py-1
                  rounded-lg
                  text-[11px]
                  font-bold
                ">

                  ₹{vendor.pending}

                </span>

              </div>

              {/* ACTIONS */}
              <div className="
                flex
                gap-1.5
              ">

                <button

                  onClick={() => {

                    setSelectedVendor(vendor);

                    setShowModal(true);

                  }}

                  className="
                    h-8
                    px-2.5
                    bg-blue-50
                    hover:bg-blue-100
                    text-blue-700
                    rounded-lg
                    text-[11px]
                    font-semibold
                    flex
                    items-center
                    gap-1
                  "
                >

                  <FaEye className="text-[10px]" />

                  View

                </button>

                <button

                  onClick={() =>
                    payVendor(vendor)
                  }

                  className="
                    h-8
                    px-2.5
                    bg-green-50
                    hover:bg-green-100
                    text-green-700
                    rounded-lg
                    text-[11px]
                    font-semibold
                    flex
                    items-center
                    gap-1
                  "
                >

                  <FaWallet className="text-[10px]" />

                  Pay

                </button>

              </div>

            </div>

          ))

        )}

      </div>

      {/* MODAL */}
      {showModal && selectedVendor && (

        <div className="
          fixed
          inset-0
          bg-black/40
          z-50
          flex
          justify-center
          items-center
          p-3
        ">

          <div className="
            bg-white
            w-full
            max-w-2xl
            rounded-2xl
            shadow-2xl
            overflow-hidden
            max-h-[90vh]
            flex
            flex-col
          ">

            {/* TOP */}
            <div className="
              flex
              justify-between
              items-center
              px-4
              py-3
              border-b
              bg-slate-50
            ">

              <div className="
                flex
                items-center
                gap-3
              ">

                <div className="
                  w-11
                  h-11
                  rounded-xl
                  bg-cyan-100
                  flex
                  items-center
                  justify-center
                  text-cyan-700
                ">

                  <FaStore />

                </div>

                <div>

                  <h2 className="
                    text-sm
                    font-bold
                    text-slate-700
                  ">

                    {selectedVendor.business_name}

                  </h2>

                  <p className="
                    text-[10px]
                    text-slate-400
                  ">

                    {selectedVendor.owner_name}

                  </p>

                </div>

              </div>

              <button

                onClick={() =>
                  setShowModal(false)
                }

                className="
                  w-8
                  h-8
                  rounded-lg
                  bg-red-50
                  text-red-500
                  flex
                  items-center
                  justify-center
                  text-xs
                "
              >

                <FaTimes />

              </button>

            </div>

            {/* MINI CARDS */}
            <div className="
              grid
              grid-cols-3
              gap-2
              p-3
            ">

              <MiniCard
                title="Orders"
                value={selectedVendor.totalOrders}
                color="cyan"
              />

              <MiniCard
                title="Revenue"
                value={`₹${selectedVendor.vendorRevenue}`}
                color="green"
              />

              <MiniCard
                title="Pending"
                value={`₹${selectedVendor.pending}`}
                color="orange"
              />

            </div>

            {/* ORDER TABLE */}
            <div className="
              px-3
              pb-3
              overflow-auto
            ">

              <div className="
                border
                rounded-2xl
                overflow-hidden
              ">

                {/* HEAD */}
                <div className="
                  grid
                  grid-cols-4
                  gap-2
                  bg-slate-50
                  px-3
                  py-3
                  text-[10px]
                  font-bold
                  text-slate-500
                ">

                  <div>Order</div>
                  <div>Event</div>
                  <div>Revenue</div>
                  <div>Status</div>

                </div>

                {/* ROWS */}
                {
                  selectedVendor.orderList.map(
                    (order,index) => (

                      <div

                        key={index}

                        className="
                          grid
                          grid-cols-4
                          gap-2
                          px-3
                          py-3
                          border-t
                          items-center
                          text-xs
                        "
                      >

                        <div className="
                          font-bold
                          text-slate-700
                        ">

                          #{order.orderId}

                        </div>

                        <div className="
                          text-slate-600
                          font-medium
                        ">

                          {order.event}

                        </div>

                        <div className="
                          text-green-700
                          font-bold
                        ">

                          ₹{order.revenue}

                        </div>

                        <div>

                          <span className="
                            bg-green-100
                            text-green-700
                            px-2
                            py-1
                            rounded-lg
                            text-[10px]
                            font-bold
                          ">

                            {order.status}

                          </span>

                        </div>

                      </div>

                    )
                  )
                }

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

// CARD
function Card({
title,
value,
icon,
color
}){

const styles={

green:
"bg-green-50 border-green-100 text-green-700",

blue:
"bg-blue-50 border-blue-100 text-blue-700",

orange:
"bg-orange-50 border-orange-100 text-orange-700"

}

return(

<div className={`
${styles[color]}
border
rounded-2xl
p-4
flex
justify-between
items-center
`}>

<div>

<p className="
text-[11px]
opacity-70
">
{title}
</p>

<h2 className="
text-lg
font-bold
mt-1
">
{value}
</h2>

</div>

<div className="
text-lg
opacity-80
">

{icon}

</div>

</div>

);

}

// MINI CARD
function MiniCard({
title,
value,
color
}){

const styles={

cyan:
"bg-cyan-50 border-cyan-100 text-cyan-700",

green:
"bg-green-50 border-green-100 text-green-700",

orange:
"bg-orange-50 border-orange-100 text-orange-700"

}

return(

<div className={`
${styles[color]}
border
rounded-2xl
p-3
`}>

<p className="
text-[10px]
opacity-70
">
{title}
</p>

<h2 className="
text-lg
font-bold
mt-1
">
{value}
</h2>

</div>

);

}