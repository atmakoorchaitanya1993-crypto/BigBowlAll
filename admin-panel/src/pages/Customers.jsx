import { useEffect, useState } from "react";

import {
  FaSearch,
  FaUsers,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function Customers() {

  const [search, setSearch] =
    useState("");

  const [openRow, setOpenRow] =
    useState(null);

  const [customers, setCustomers] =
    useState([]);

  useEffect(() => {

    fetchCustomers();

  }, []);

  // 🔥 FETCH
  const fetchCustomers = async () => {

    try {

      // 🔥 USERS
      const { data: users } =
        await supabase

          .from("users")

          .select("*")

          .eq("role", "customer");

      // 🔥 ADDRESSES
      const { data: addresses } =
        await supabase

          .from("addresses")

          .select("*");

      // 🔥 ORDERS
      const { data: orders } =
        await supabase

          .from("orders_users")

          .select("*");

      // 🔥 MERGE
      const merged = users.map((user) => {

        const userAddresses =
          addresses

            .filter(
              (a) =>
                a.user_phone === user.phone
            )

            .map(
              (a) =>
                `${a.full_address || ""}, ${a.city || ""}, ${a.state || ""}`
            );

        // 🔥 FIXED ORDER COUNT
        const totalOrders =
          orders?.filter(
            (o) =>

              o.user_phone === user.phone

              ||

              o.phone === user.phone

              ||

              o.user_id === user.id

              ||

              o.customer_phone === user.phone

          ).length || 0;

        return {

          id: user.id,

          name: user.name,

          email: user.email,

          phone: user.phone,

          orders: totalOrders,

          addresses: userAddresses,

        };

      });

      setCustomers(merged);

    } catch (err) {

      console.log(err);

    }

  };

  // 🔍 SEARCH
  const filteredCustomers =
    customers.filter((c) =>

      c.name
        ?.toLowerCase()
        .includes(
          search.toLowerCase()
        )

    );

  return (

    <div className="
      min-h-screen
      bg-[#F6F8FC]
      p-4
    ">

      {/* 🔥 HEADER */}
      <div className="
        bg-gradient-to-r
        from-emerald-50
        to-cyan-50
        rounded-2xl
        p-4
        mb-4
        border
        border-emerald-100
        flex
        justify-between
        items-center
      ">

        <div>

          <h1 className="
            text-xl
            font-black
            text-slate-700
          ">
            Customers
          </h1>

          <p className="
            text-[11px]
            text-slate-500
            font-semibold
            mt-1
          ">
            Registered customer management
          </p>

        </div>

        <div className="
          bg-white
          px-4
          py-3
          rounded-2xl
          border
          border-emerald-100
          flex
          items-center
          gap-3
          shadow-sm
        ">

          <div className="
            w-10
            h-10
            rounded-xl
            bg-emerald-100
            flex
            items-center
            justify-center
          ">

            <FaUsers
              className="
                text-emerald-600
                text-sm
              "
            />

          </div>

          <div>

            <p className="
              text-[10px]
              font-bold
              text-slate-400
            ">
              Customers
            </p>

            <h2 className="
              text-lg
              font-black
              text-slate-700
            ">
              {customers.length}
            </h2>

          </div>

        </div>

      </div>

      {/* 🔥 SEARCH */}
      <div className="
        flex
        items-center
        gap-2
        bg-white
        px-4
        py-3
        rounded-2xl
        border
        border-cyan-100
        w-[260px]
        mb-4
        shadow-sm
      ">

        <FaSearch
          className="
            text-slate-400
            text-xs
          "
        />

        <input

          placeholder="Search customer"

          value={search}

          onChange={(e)=>
            setSearch(e.target.value)
          }

          className="
            outline-none
            text-xs
            font-semibold
            w-full
            bg-transparent
            text-slate-700
          "
        />

      </div>

      {/* 🔥 TABLE */}
      <div className="
        bg-white
        rounded-2xl
        overflow-hidden
        border
        border-slate-200
        shadow-sm
      ">

        <div className="
          overflow-auto
          max-h-[80vh]
        ">

          <table className="
            w-full
            text-xs
          ">

            {/* 🔥 HEAD */}
            <thead className="
              bg-slate-50
              sticky
              top-0
              z-10
            ">

              <tr className="
                text-slate-600
              ">

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Customer
                </th>

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Email
                </th>

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Phone
                </th>

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Orders
                </th>

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Addresses
                </th>

              </tr>

            </thead>

            {/* 🔥 BODY */}
            <tbody>

              {filteredCustomers.map(
                (customer, index) => (

                  <>
                    <tr

                      key={customer.id}

                      className="
                        border-t
                        border-slate-100
                        hover:bg-cyan-50
                        transition
                      "
                    >

                      {/* NAME */}
                      <td className="
                        p-3
                      ">

                        <div className="
                          flex
                          items-center
                          gap-2
                        ">

                          <div className="
                            w-9
                            h-9
                            rounded-xl
                            bg-cyan-100
                            flex
                            items-center
                            justify-center
                            font-black
                            text-cyan-700
                            text-xs
                          ">

                            {
                              customer.name
                              ?.charAt(0)
                              ?.toUpperCase()
                            }

                          </div>

                          <div>

                            <p className="
                              font-black
                              text-slate-700
                              text-xs
                            ">
                              {customer.name}
                            </p>

                            <p className="
                              text-[10px]
                              text-slate-400
                              font-semibold
                              mt-1
                            ">
                              ID:
                              {" "}
                              #{customer.id}
                            </p>

                          </div>

                        </div>

                      </td>

                      {/* EMAIL */}
                      <td className="
                        p-3
                        font-semibold
                        text-slate-600
                      ">

                        <div className="
                          flex
                          items-center
                          gap-2
                        ">

                          <FaEnvelope
                            className="
                              text-pink-400
                              text-[10px]
                            "
                          />

                          {customer.email}

                        </div>

                      </td>

                      {/* PHONE */}
                      <td className="
                        p-3
                        font-semibold
                        text-slate-700
                      ">

                        <div className="
                          flex
                          items-center
                          gap-2
                        ">

                          <FaPhoneAlt
                            className="
                              text-orange-400
                              text-[10px]
                            "
                          />

                          {customer.phone}

                        </div>

                      </td>

                      {/* ORDERS */}
                      <td className="
                        p-3
                      ">

                        <div className="
                          bg-violet-100
                          text-violet-700
                          inline-flex
                          items-center
                          gap-1
                          px-3
                          py-1.5
                          rounded-xl
                          text-[10px]
                          font-black
                          min-w-[72px]
                          justify-center
                        ">

                          {customer.orders}
                          {" "}

                          {customer.orders === 1
                          ? "Order"
                          : "Orders"}

                        </div>

                      </td>

                      {/* ADDRESS */}
                      <td className="
                        p-3
                      ">

                        <button

                          onClick={() =>
                            setOpenRow(
                              openRow === index
                                ? null
                                : index
                            )
                          }

                          className="
                            bg-amber-100
                            hover:bg-amber-200
                            text-amber-700
                            px-3
                            py-1.5
                            rounded-xl
                            text-[10px]
                            font-black
                            transition
                          "
                        >

                          View (
                          {
                            customer.addresses.length
                          }
                          )

                        </button>

                      </td>

                    </tr>

                    {/* 🔥 EXPANDED */}
                    {openRow === index && (

                      <tr className="
                        bg-slate-50
                      ">

                        <td
                          colSpan="5"
                          className="
                            p-4
                          "
                        >

                          <div className="
                            grid
                            grid-cols-1
                            md:grid-cols-2
                            gap-3
                          ">

                            {
                              customer.addresses.length > 0

                              ?

                              customer.addresses.map(
                                (addr, i) => (

                                  <div

                                    key={i}

                                    className="
                                      border
                                      border-slate-200
                                      rounded-2xl
                                      p-3
                                      bg-white
                                      flex
                                      items-start
                                      gap-3
                                    "
                                  >

                                    <div className="
                                      w-8
                                      h-8
                                      rounded-xl
                                      bg-rose-100
                                      flex
                                      items-center
                                      justify-center
                                    ">

                                      <FaMapMarkerAlt
                                        className="
                                          text-rose-500
                                          text-xs
                                        "
                                      />

                                    </div>

                                    <div>

                                      <p className="
                                        text-[10px]
                                        font-black
                                        text-slate-700
                                        mb-1
                                      ">
                                        Address
                                      </p>

                                      <p className="
                                        text-[10px]
                                        font-semibold
                                        text-slate-500
                                        leading-5
                                      ">
                                        {addr}
                                      </p>

                                    </div>

                                  </div>

                                )
                              )

                              :

                              <div className="
                                text-xs
                                font-semibold
                                text-slate-500
                              ">
                                No addresses
                              </div>

                            }

                          </div>

                        </td>

                      </tr>

                    )}

                  </>

                )
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}