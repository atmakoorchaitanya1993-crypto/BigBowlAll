import { useState } from "react";

import {
  FaPhoneAlt,
  FaEnvelope,
  FaWhatsapp,
  FaPaperPlane,
  FaHeadset,
  FaComments,
  FaLifeRing,
} from "react-icons/fa";

export default function VendorSupport() {

  const adminPhone = "+91 9876543210";
  const adminMail = "support@yourapp.com";

  const [subject, setSubject] =
    useState("");

  const [message, setMessage] =
    useState("");

  const mailLink =
    `mailto:${adminMail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  return (

    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-3 bg-gradient-to-br from-orange-100 via-amber-50 to-yellow-100">

      {/* FULL BACKGROUND ANIMATIONS */}

      {/* BIG GLOW */}
      <div className="
        absolute
        top-[-120px]
        left-[-120px]
        w-[420px]
        h-[420px]
        rounded-full
        bg-orange-400/30
        blur-3xl
        animate-pulse
      " />

      <div className="
        absolute
        bottom-[-150px]
        right-[-120px]
        w-[450px]
        h-[450px]
        rounded-full
        bg-yellow-300/30
        blur-3xl
        animate-pulse
      " />

      {/* FLOATING SUPPORT ICONS */}

      <div className="
        absolute
        top-[12%]
        left-[8%]
        text-orange-400/30
        text-6xl
        animate-bounce
      ">
        <FaHeadset />
      </div>

      <div className="
        absolute
        top-[20%]
        right-[10%]
        text-yellow-400/30
        text-5xl
        animate-pulse
      ">
        <FaComments />
      </div>

      <div className="
        absolute
        bottom-[18%]
        left-[12%]
        text-orange-300/30
        text-5xl
        animate-bounce
      ">
        <FaLifeRing />
      </div>

      <div className="
        absolute
        bottom-[10%]
        right-[15%]
        text-yellow-500/20
        text-7xl
        animate-pulse
      ">
        <FaEnvelope />
      </div>

      {/* FLOATING WAVES */}
      <div className="
        absolute
        top-[30%]
        left-[25%]
        w-56
        h-56
        border-[18px]
        border-orange-300/20
        rounded-full
        animate-ping
      " />

      <div className="
        absolute
        bottom-[25%]
        right-[20%]
        w-72
        h-72
        border-[22px]
        border-yellow-300/20
        rounded-full
        animate-pulse
      " />

      {/* MOVING DOTS */}
      <div className="
        absolute
        top-[40%]
        left-[45%]
        flex
        gap-3
      ">

        <span className="
          w-4
          h-4
          rounded-full
          bg-orange-400
          animate-bounce
        " />

        <span className="
          w-4
          h-4
          rounded-full
          bg-yellow-400
          animate-bounce
          delay-150
        " />

        <span className="
          w-4
          h-4
          rounded-full
          bg-amber-300
          animate-bounce
          delay-300
        " />

      </div>

      {/* MAIN CARD */}
      <div className="
        relative
        z-10
        w-full
        max-w-sm
        bg-white/90
        backdrop-blur-xl
        rounded-3xl
        shadow-2xl
        border
        border-white/40
        overflow-hidden
      ">

        {/* HEADER */}
        <div className="
          bg-gradient-to-r
          from-orange-500
          via-orange-400
          to-yellow-400
          px-4
          py-4
          text-center
          text-white
          relative
          overflow-hidden
        ">

          {/* HEADER SHAPES */}
          <div className="
            absolute
            -top-8
            -right-8
            w-28
            h-28
            rounded-full
            bg-white/10
          " />

          <div className="
            absolute
            -bottom-10
            -left-10
            w-32
            h-32
            rounded-full
            bg-white/10
          " />

          <h1 className="
            text-xl
            font-black
            tracking-wide
            relative
            z-10
          ">
            Big Bowl Support
          </h1>

          <p className="
            text-[11px]
            text-orange-100
            mt-1
            relative
            z-10
          ">
            Vendor support center
          </p>

        </div>

        {/* BODY */}
        <div className="p-3 space-y-2.5">

          {/* CALL */}
          <a
            href={`tel:${adminPhone}`}
            className="
              flex
              items-center
              gap-3
              bg-orange-50
              hover:bg-orange-100
              transition-all
              duration-300
              rounded-2xl
              p-2.5
              border
              border-orange-100
              hover:scale-[1.03]
            "
          >

            <div className="
              w-9
              h-9
              rounded-xl
              bg-orange-500
              text-white
              flex
              items-center
              justify-center
              text-sm
            ">
              <FaPhoneAlt />
            </div>

            <div>

              <p className="
                text-[9px]
                font-bold
                uppercase
                text-orange-700
              ">
                Call Admin
              </p>

              <h2 className="
                text-xs
                font-black
                text-slate-800
              ">
                {adminPhone}
              </h2>

            </div>

          </a>

          {/* WHATSAPP */}
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noreferrer"
            className="
              flex
              items-center
              gap-3
              bg-green-50
              hover:bg-green-100
              transition-all
              duration-300
              rounded-2xl
              p-2.5
              border
              border-green-100
              hover:scale-[1.03]
            "
          >

            <div className="
              w-9
              h-9
              rounded-xl
              bg-green-500
              text-white
              flex
              items-center
              justify-center
              text-sm
            ">
              <FaWhatsapp />
            </div>

            <div>

              <p className="
                text-[9px]
                font-bold
                uppercase
                text-green-700
              ">
                WhatsApp
              </p>

              <h2 className="
                text-xs
                font-black
                text-slate-800
              ">
                Chat Support
              </h2>

            </div>

          </a>

          {/* EMAIL */}
          <div className="
            bg-white/70
            backdrop-blur-md
            rounded-2xl
            p-2.5
            border
          ">

            <div className="
              flex
              items-center
              gap-3
              mb-2
            ">

              <div className="
                w-9
                h-9
                rounded-xl
                bg-orange-500
                text-white
                flex
                items-center
                justify-center
                text-sm
              ">
                <FaEnvelope />
              </div>

              <div>

                <p className="
                  text-[9px]
                  font-bold
                  uppercase
                  text-orange-700
                ">
                  Email Support
                </p>

                <h2 className="
                  text-[10px]
                  font-black
                  text-slate-800
                ">
                  {adminMail}
                </h2>

              </div>

            </div>

            {/* SUBJECT */}
            <input
              type="text"
              placeholder="Subject"
              value={subject}
              onChange={(e) =>
                setSubject(e.target.value)
              }
              className="
                w-full
                border
                rounded-xl
                px-3
                py-2
                text-xs
                outline-none
                mb-2
                bg-white
              "
            />

            {/* MESSAGE */}
            <textarea
              rows="2"
              placeholder="Type message..."
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              className="
                w-full
                border
                rounded-xl
                px-3
                py-2
                text-xs
                outline-none
                resize-none
                mb-2
                bg-white
              "
            />

            {/* BUTTON */}
            <a
              href={mailLink}
              className="
                w-full
                bg-gradient-to-r
                from-orange-500
                to-yellow-500
                hover:opacity-90
                transition-all
                duration-300
                text-white
                rounded-xl
                py-2
                font-bold
                flex
                items-center
                justify-center
                gap-2
                text-xs
                hover:scale-[1.02]
              "
            >

              <FaPaperPlane />

              Send Mail

            </a>

          </div>

        </div>

      </div>

    </div>

  );

}