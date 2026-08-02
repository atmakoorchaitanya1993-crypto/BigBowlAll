import { useEffect, useState } from "react";

import {
  FaStore,
  FaPhoneAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock
} from "react-icons/fa";

import { supabase } from "../../lib/supabase";

export default function VendorApproval() {

  const [vendors, setVendors] =
    useState([]);

  useEffect(() => {

    fetchPending();

  }, []);

  // 🔥 FETCH
  async function fetchPending() {

    const { data, error } =
      await supabase

        .from("vendors")

        .select("*")

        .eq("status", "pending");

    if (error) {

      console.log(error);

      return;

    }

    setVendors(data || []);

  }

  // 🔥 UPDATE
  async function updateStatus(
    id,
    status
  ) {

    await supabase

      .from("vendors")

      .update({ status })

      .eq("id", id);

    fetchPending();

  }

  return (

    <div className="
      min-h-screen
      bg-[#F7F9FC]
      p-4
    ">

      {/* 🔥 HEADER */}
      <div className="
        bg-gradient-to-r
        from-orange-50
        to-amber-50
        rounded-2xl
        border
        border-orange-100
        p-5
        mb-4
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
            Vendor Approvals
          </h1>

          <p className="
            text-[11px]
            text-slate-500
            font-semibold
            mt-1
          ">
            Review pending vendor registrations
          </p>

        </div>

        {/* 🔥 COUNT */}
        <div className="
          bg-white
          border
          border-orange-100
          rounded-2xl
          px-4
          py-3
          flex
          items-center
          gap-3
          shadow-sm
        ">

          <div className="
            w-10
            h-10
            rounded-xl
            bg-orange-100
            flex
            items-center
            justify-center
          ">

            <FaClock
              className="
                text-orange-600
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
              Pending Vendors
            </p>

            <h2 className="
              text-lg
              font-black
              text-slate-700
            ">
              {vendors.length}
            </h2>

          </div>

        </div>

      </div>

      {/* 🔥 TABLE */}
      <div className="
        bg-white
        rounded-2xl
        border
        border-slate-200
        shadow-sm
        overflow-hidden
      ">

        <div className="
          overflow-auto
          max-h-[82vh]
        ">

          <table className="
            w-full
            text-xs
          ">

            {/* 🔥 HEADER */}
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
                  Owner
                </th>

                <th className="
                  p-3
                  text-left
                  font-black
                ">
                  Business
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
                  text-center
                  font-black
                ">
                  Status
                </th>

                <th className="
                  p-3
                  text-center
                  font-black
                ">
                  Action
                </th>

              </tr>

            </thead>

            {/* 🔥 BODY */}
            <tbody>

              {vendors.length === 0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="
                      text-center
                      p-8
                    "
                  >

                    <div className="
                      flex
                      flex-col
                      items-center
                      gap-3
                    ">

                      <div className="
                        w-14
                        h-14
                        rounded-2xl
                        bg-slate-100
                        flex
                        items-center
                        justify-center
                      ">

                        <FaStore
                          className="
                            text-slate-400
                            text-lg
                          "
                        />

                      </div>

                      <p className="
                        text-sm
                        font-bold
                        text-slate-400
                      ">
                        No Pending Vendors
                      </p>

                    </div>

                  </td>

                </tr>

              ) : (

                vendors.map((v) => (

                  <tr

                    key={v.id}

                    className="
                      border-t
                      border-slate-100
                      hover:bg-orange-50
                      transition
                    "
                  >

                    {/* 🔥 OWNER */}
                    <td className="
                      p-3
                    ">

                      <div className="
                        flex
                        items-center
                        gap-3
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
                            v.owner_name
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
                            {
                              v.owner_name || "-"
                            }
                          </p>

                          <p className="
                            text-[10px]
                            font-semibold
                            text-slate-400
                            mt-1
                          ">
                            Vendor ID:
                            {" "}
                            #{v.id}
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* 🔥 BUSINESS */}
                    <td className="
                      p-3
                    ">

                      <div className="
                        flex
                        items-center
                        gap-2
                      ">

                        <FaStore
                          className="
                            text-orange-400
                            text-[10px]
                          "
                        />

                        <p className="
                          font-semibold
                          text-slate-700
                        ">
                          {
                            v.business_name || "-"
                          }
                        </p>

                      </div>

                    </td>

                    {/* 🔥 PHONE */}
                    <td className="
                      p-3
                    ">

                      <div className="
                        flex
                        items-center
                        gap-2
                      ">

                        <FaPhoneAlt
                          className="
                            text-green-400
                            text-[10px]
                          "
                        />

                        <p className="
                          font-semibold
                          text-slate-700
                        ">
                          {v.phone || "-"}
                        </p>

                      </div>

                    </td>

                    {/* 🔥 STATUS */}
                    <td className="
                      p-3
                      text-center
                    ">

                      <div className="
                        inline-flex
                        items-center
                        gap-1
                        bg-yellow-100
                        text-yellow-700
                        px-3
                        py-1.5
                        rounded-xl
                        text-[10px]
                        font-black
                      ">

                        <FaClock
                          className="
                            text-[9px]
                          "
                        />

                        Pending

                      </div>

                    </td>

                    {/* 🔥 ACTIONS */}
                    <td className="
                      p-3
                    ">

                      <div className="
                        flex
                        justify-center
                        gap-2
                      ">

                        {/* APPROVE */}
                        <button

                          onClick={() =>
                            updateStatus(
                              v.id,
                              "approved"
                            )
                          }

                          className="
                            bg-green-100
                            hover:bg-green-200
                            text-green-700
                            px-3
                            py-2
                            rounded-xl
                            text-[10px]
                            font-black
                            flex
                            items-center
                            gap-1
                            transition
                          "
                        >

                          <FaCheckCircle
                            className="
                              text-[10px]
                            "
                          />

                          Approve

                        </button>

                        {/* REJECT */}
                        <button

                          onClick={() =>
                            updateStatus(
                              v.id,
                              "rejected"
                            )
                          }

                          className="
                            bg-red-100
                            hover:bg-red-200
                            text-red-700
                            px-3
                            py-2
                            rounded-xl
                            text-[10px]
                            font-black
                            flex
                            items-center
                            gap-1
                            transition
                          "
                        >

                          <FaTimesCircle
                            className="
                              text-[10px]
                            "
                          />

                          Reject

                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}