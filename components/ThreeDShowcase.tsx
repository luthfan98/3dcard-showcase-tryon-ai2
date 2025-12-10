// components/ThreeDShowcase.tsx
"use client";

import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { SHOWCASE_ITEMS, type ShowcaseItem } from "./showcaseItems";
import { RingCarousel } from "./RingCarousel";
import { TryOnModal } from "./TryOnModal";

export default function ThreeDShowcase() {
  const [activeItem, setActiveItem] = useState<ShowcaseItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = (item: ShowcaseItem) => {
    setActiveItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveItem(null);
  };

  return (
    <>
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#020817] via-[#020713] to-[#020617] text-white">
        {/* Background Glow */}
        <div className="absolute inset-0 pointer-events-none opacity-60">
          <div className="absolute left-1/2 top-1/3 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#22c55e33,transparent_65%)] blur-3xl" />
        </div>

        <div className="relative z-10 flex w-full max-w-6xl flex-col items-center gap-10 px-4 py-10">
          {/* TOP BUTTONS */}
          <div className="flex w-full items-center justify-between">
            <button
              className="group rounded-full bg-gradient-to-r from-[#fb7185] to-[#f97316] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_40px_rgba(248,113,113,0.6)] transition hover:scale-[1.03]"
              type="button"
            >
              <span className="mr-1 inline-block align-middle">✦</span>
              <span className="align-middle">Get This For Your Site</span>
            </button>

            <button
              className="group rounded-full bg-gradient-to-r from-[#22c55e] to-[#22c55e] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_40px_rgba(34,197,94,0.6)] transition hover:scale-[1.03]"
              type="button"
            >
              <span className="mr-1 inline-block align-middle">✦</span>
              <span className="align-middle">Explore More Brands</span>
            </button>
          </div>

          {/* RING + SWIPE */}
          <RingCarousel
            items={SHOWCASE_ITEMS}
            isModalOpen={isModalOpen}
            activeItem={activeItem}
            onFrontItemClick={handleOpenModal}
          />

          {/* Discover more */}
          <div className="mt-32 flex flex-col items-center gap-3 text-xs text-slate-300/70">
            <span className="tracking-[0.3em] uppercase">
              Discover More
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/40 text-[10px] text-slate-100 shadow-[0_0_20px_rgba(0,0,0,0.6)]">
              ↓
            </div>
          </div>
        </div>
      </section>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && activeItem && (
          <TryOnModal item={activeItem} onClose={handleCloseModal} />
        )}
      </AnimatePresence>
    </>
  );
}
