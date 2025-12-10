// components/TryOnModal.tsx

import React, { useRef } from "react";
import { motion } from "framer-motion";
import type { ShowcaseItem } from "./showcaseItems";

interface TryOnModalProps {
  item: ShowcaseItem;
  onClose: () => void;
}

export function TryOnModal({ item, onClose }: TryOnModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-3xl mx-4 rounded-3xl border border-emerald-400/40 bg-slate-950/95 shadow-[0_0_80px_rgba(16,185,129,0.5)] overflow-hidden"
        initial={{ opacity: 0, scaleX: 0.3, scaleY: 0.3 }}
        animate={{
          opacity: 1,
          scaleX: [0.3, 1.05, 1],
          scaleY: [0.3, 0.3, 1],
        }}
        exit={{ opacity: 0, scaleX: 0.6, scaleY: 0.2 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating green outline & glow */}
        <motion.div
          className="pointer-events-none absolute inset-[-4px] rounded-[30px] border border-emerald-400/40"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{
            opacity: [0.2, 0.6, 0.3],
            scale: [0.96, 1.03, 0.99, 1],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            boxShadow: "0 0 40px rgba(16,185,129,0.65)",
          }}
        />

        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/90 transition"
        >
          ✕ Close
        </button>

        {/* CONTENT */}
        <div className="relative z-10 grid gap-7 p-6 md:p-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)]">
          {/* LEFT: IMAGE */}
          <div className="flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-2xl bg-slate-900/80 aspect-[4/3]">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
              <div className="absolute bottom-4 left-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-emerald-200/80">
                Virtual Try-On
              </div>
            </div>
            <div className="text-[11px] text-slate-400">
              Upload your photo to preview how this{" "}
              <span className="text-emerald-300">
                {item.title.toLowerCase()}
              </span>{" "}
              looks on you in seconds.
            </div>
          </div>

          {/* RIGHT: INFO + UPLOAD + CTA */}
          <div className="flex flex-col gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald-300/80">
                {item.subtitle}
              </div>
              <div className="text-xl md:text-2xl font-semibold text-slate-50">
                {item.title}
              </div>
              <div className="text-xs text-slate-400 leading-relaxed">
                Experience this style in real time. Our virtual try-on
                aligns with your face and posture to help you decide
                faster, with confidence.
              </div>
            </div>

            {/* Upload area */}
            <div
              className="mt-2 flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-400/35 bg-slate-900/60 px-4 py-6 text-xs text-slate-300/80 hover:border-emerald-400 hover:bg-slate-900/90 transition cursor-pointer"
              onClick={handleUploadClick}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  console.log("Selected file:", file.name);
                }}
              />
              <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-emerald-300/80">
                Upload Your Photo
              </div>
              <div className="text-[11px] text-slate-400 text-center">
                Click to upload a clear photo of your face or upper
                body.
                <br />
                PNG / JPG · Up to 5MB
              </div>
            </div>

            {/* CTA */}
            <motion.button
              type="button"
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-[1.02] active:scale-[0.98] transition"
              whileTap={{ scale: 0.96 }}
            >
              Try Now ↯
            </motion.button>

            <div className="mt-1 text-[10px] text-slate-500">
              No data is stored. Your photo is processed securely for a
              one-time preview.
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
