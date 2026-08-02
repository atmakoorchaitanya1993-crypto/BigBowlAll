import { useEffect, useState } from "react";

import {
  FaSearch,
  FaStore,
  FaPhoneAlt,
  FaCheckCircle,
  FaEye
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import { supabase } from "../../lib/supabase";

export default function Vendors() {

  const [search, setSearch] =
    useState("");

  const [vendors, setVendors] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  const navigate = useNavigate();

  useEffect(() => {

    fetchVendors();

  }, []);

  // 🔥 FETCH
  async function fetchVendors() {

    try {

      setLoading(true);

      const { data, error } =
        await supabase

          .from("vendors")

          .select("*")

          .eq("status", "approved");

      if (error) throw error;

      setVendors(data || []);

    } catch (err) {

      console.error(err.message);

      setError(
        "Failed to load vendors"
      );

    } finally {

      setLoading(false);

    }

  }

  // 🔍 FILTER
  const filtered =
    vendors.filter(v =>

      (v.owner_name || "")
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )

      ||

      (v.business_name || "")
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )

    );

  return (

    <div className="
      min-h-screen
      bg-[#F7F9FC]
      p-4
    ">

      {/* 🔥 HEADER */}
      <div className="
        bg-gradient-to-r
        from-cyan-50
        to-blue-50
        rounded-2xl
        border
        border-cyan-100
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
            Vendors
          </h1>

          <p className="
            text-[11px]
            text-slate-500
            font-semibold
            mt-1
          ">
            Approved vendor management
          </p>

        </div>

        {/* 🔥 COUNT */}
        <div className="
          bg-white
          border
          border-cyan-100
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
            bg-cyan-100
            flex
            items-center
            justify-center
          ">

            <FaStore
              className="
                text-cyan-600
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
              Vendors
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

          placeholder="Search vendor"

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
        border
        border-slate-200
        shadow-sm
        overflow-hidden
      ">

        {/* 🔥 LOADING */}
        {loading && (

          <div className="
            p-6
            text-xs
            font-semibold
            text-slate-500
          ">
            Loading vendors...
          </div>

        )}

        {/* 🔥 ERROR */}
        {error && (

          <div className="
            p-6
            text-xs
            font-semibold
            text-red-500
          ">
            {error}
          </div>

        )}

        {/* 🔥 NO DATA */}
        {!loading
        &&
        !error
        &&
        filtered.length === 0 && (

          <div className="
            p-8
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
              No Vendors Found
            </p>

          </div>

        )}

        {/* 🔥 TABLE */}
        {!loading
        &&
        !error
        &&
        filtered.length > 0 && (

          <div className="
            overflow-auto
            max-h-[82vh]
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

                {filtered.map((v) => (

                  <tr

                    key={v.id}

                    className="
                      border-t
                      border-slate-100
                      hover:bg-cyan-50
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
                            text-cyan-400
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
                        bg-green-100
                        text-green-700
                        px-3
                        py-1.5
                        rounded-xl
                        text-[10px]
                        font-black
                      ">

                        <FaCheckCircle
                          className="
                            text-[9px]
                          "
                        />

                        Approved

                      </div>

                    </td>

                    {/* 🔥 ACTION */}
                    <td className="
                      p-3
                      text-center
                    ">

                      <button

                        onClick={() =>
                          navigate(
                            `/admin/vendor-details/${v.id}`
                          )
                        }

                        className="
                          bg-blue-100
                          hover:bg-blue-200
                          text-blue-700
                          px-4
                          py-2
                          rounded-xl
                          text-[10px]
                          font-black
                          inline-flex
                          items-center
                          gap-1
                          transition
                        "
                      >

                        <FaEye
                          className="
                            text-[10px]
                          "
                        />

                        View

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );

}