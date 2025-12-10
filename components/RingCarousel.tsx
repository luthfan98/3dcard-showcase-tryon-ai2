// components/RingCarousel.tsx

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { ShowcaseItem } from "./showcaseItems";

function normalizeAngle(deg: number) {
  return ((deg % 360) + 360) % 360;
}

interface RingCarouselProps {
  items: ShowcaseItem[];
  isModalOpen: boolean;
  activeItem: ShowcaseItem | null;
  onFrontItemClick: (item: ShowcaseItem) => void;
}

export function RingCarousel({
  items,
  isModalOpen,
  activeItem,
  onFrontItemClick,
}: RingCarouselProps) {
  const itemCount = items.length;
  const step = 360 / itemCount;

  const ringTiltX = -18;
  const baseRadius = 410;

  const [renderAngle, setRenderAngle] = useState(0);

  const angleRef = useRef(0);
  const velocityRef = useRef(-0.01); // auto-rotate pelan

  // drag refs
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dragAccumRef = useRef(0);
  const dragStartTimeRef = useRef(0);

  // front & exit card
  const [frontIndex, setFrontIndex] = useState(0);
  const prevFrontRef = useRef(0);
  const [exitIndex, setExitIndex] = useState<number | null>(null);

  // EXIT beam/shockwave progress: 0 → 1 (0 = efek max, 1 = hilang)
  const [exitProgress, setExitProgress] = useState(1);
  const exitProgressRef = useRef(1);

  // HOVER LOCK: stop & snap ke tengah
  const hoverLockRef = useRef(false);
  const hoverTargetAngleRef = useRef<number | null>(null);

  // untuk membekukan ring saat modal terbuka
  const modalOpenRef = useRef(isModalOpen);
  useEffect(() => {
    modalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  // =============================
  // AUTO ROTATE + EXIT FX TICK
  // =============================
  useEffect(() => {
    let frameId: number;
    let last = performance.now();

    const baseSpeed = -0.01;
    const friction = 0.015;
    const exitDuration = 30; // exit FX cepat

    const loop = (time: number) => {
      const dt = time - last;
      last = time;

      if (modalOpenRef.current) {
        // modal terbuka → freeze ring
        setRenderAngle(angleRef.current);
      } else if (
        hoverLockRef.current &&
        hoverTargetAngleRef.current !== null
      ) {
        // MODE SNAP KE TENGAH SAAT HOVER FRONT CARD
        const target = hoverTargetAngleRef.current;
        const diff = target - angleRef.current; // derajat
        const snapThreshold = 0.1; // kalau sudah sangat dekat, langsung snap

        if (Math.abs(diff) < snapThreshold) {
          // sudah di tengah, berhenti total
          angleRef.current = target;
          velocityRef.current = 0;
        } else {
          // semakin jauh → semakin cepat, mendekati → melambat
          let desiredVel = diff * 0.003; // faktor geser
          const maxHoverVel = 0.09;

          if (desiredVel > maxHoverVel) desiredVel = maxHoverVel;
          if (desiredVel < -maxHoverVel) desiredVel = -maxHoverVel;

          velocityRef.current = desiredVel;
          angleRef.current += velocityRef.current * dt;
        }
        setRenderAngle(angleRef.current);
      } else {
        // MODE NORMAL: auto-rotate + friction
        angleRef.current += velocityRef.current * dt;

        const v = velocityRef.current;
        velocityRef.current = v + (baseSpeed - v) * friction;
        setRenderAngle(angleRef.current);
      }

      // exit FX progress 0 → 1
      if (exitProgressRef.current < 1) {
        const next = exitProgressRef.current + dt / exitDuration;
        const clamped = next > 1 ? 1 : next;
        exitProgressRef.current = clamped;
        setExitProgress(clamped);
      }

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // =============================
  // SWIPE AREA
  // =============================
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // kalau lagi lock hover atau modal terbuka, jangan bisa drag
    if (hoverLockRef.current || modalOpenRef.current) return;

    draggingRef.current = true;
    lastXRef.current = e.clientX;
    dragAccumRef.current = 0;
    dragStartTimeRef.current = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;

    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;

    dragAccumRef.current += dx;

    const rotationPerPixel = 0.15;
    angleRef.current += dx * rotationPerPixel;
    setRenderAngle(angleRef.current);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const dragTotal = dragAccumRef.current;
    const dt = performance.now() - dragStartTimeRef.current || 1;

    // kalau geser dikit banget, anggap tap, jangan spin
    if (Math.abs(dragTotal) < 12) return;

    const pxPerMs = dragTotal / dt;
    const rotationPerPixel = 0.15;

    // base velocity (sedikit lebih besar)
    const baseVel = pxPerMs * rotationPerPixel * 0.8;

    // BOOST UNTUK SWIPE CEPAT
    const swipeSpeed = Math.abs(pxPerMs);
    const boost = 1 + Math.min(swipeSpeed * 8, 3); // 1x–4x

    let vel = baseVel * boost;

    // batas maksimum
    const maxVel = 0.45;
    if (vel > maxVel) vel = maxVel;
    if (vel < -maxVel) vel = -maxVel;

    velocityRef.current = vel;
  };

  // =============================
  // DRAMATIC SPIN MODE
  // =============================
  const spinSpeed = Math.abs(velocityRef.current);
  const fastSpinThreshold = 0.035;
  const fastRange = 0.07;

  let fastSpinT = 0;
  if (spinSpeed > fastSpinThreshold) {
    fastSpinT = Math.min(
      1,
      (spinSpeed - fastSpinThreshold) / fastRange
    );
  }
  if (spinSpeed < fastSpinThreshold) {
    fastSpinT *= 0.85;
  }

  const isFastSpin = fastSpinT > 0.5;

  // =============================
  // HITUNG FRONT INDEX
  // =============================
  useEffect(() => {
    let bestIndex = 0;
    let minClose = Infinity;

    for (let i = 0; i < itemCount; i++) {
      const baseAngleItem = i * step;
      const worldAngle = normalizeAngle(
        baseAngleItem + angleRef.current
      );
      let diff = worldAngle;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      const closeness = Math.abs(diff);

      if (closeness < minClose) {
        minClose = closeness;
        bestIndex = i;
      }
    }

    setFrontIndex(bestIndex);
  }, [renderAngle, itemCount, step]);

  // =============================
  // TRIGGER EXIT FX PADA KARTU LAMA
  // =============================
  useEffect(() => {
    const prevIndex = prevFrontRef.current;

    if (frontIndex !== prevIndex) {
      // kartu lama jadi exit target
      setExitIndex(prevIndex);
      exitProgressRef.current = 0;
      setExitProgress(0);
      prevFrontRef.current = frontIndex;
    }
  }, [frontIndex]);

  // =============================
  // HOVER HANDLERS UNTUK KARTU
  // =============================
  const handleCardMouseEnter = (index: number) => {
    // hanya snap kalau kartu yang di-hover adalah kartu terdepan
    if (index !== frontIndex || modalOpenRef.current) return;

    hoverLockRef.current = true;

    const baseAngleItem = index * step;
    const currentAngle = angleRef.current;

    // cari multiple 360 terdekat supaya pergerakan paling pendek
    const raw = currentAngle + baseAngleItem;
    const k = Math.round(raw / 360);
    const target = -baseAngleItem + 360 * k;

    hoverTargetAngleRef.current = target;
  };

  const handleCardMouseLeave = () => {
    if (!hoverLockRef.current) return;

    hoverLockRef.current = false;
    hoverTargetAngleRef.current = null;
    // setelah hover lepas, terusin auto-rotate biasa (pelan)
    velocityRef.current = -0.01;
  };

  // =============================
  // CLICK CARD UTAMA → SHAKE + MODAL
  // =============================
  const handleCardClick = (item: ShowcaseItem, index: number) => {
    if (index !== frontIndex) return; // hanya kartu terdepan
    onFrontItemClick(item);
    hoverLockRef.current = false;
    hoverTargetAngleRef.current = null;
    velocityRef.current = 0;
  };

  return (
    <div
      className="relative flex h-[420px] w-full items-center justify-center md:h-[460px] touch-none cursor-grab active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className="relative flex h-full w-full items-center justify-center"
        style={{ perspective: "1600px" }}
      >
        <motion.div
          className="relative h-[320px] w-[320px]"
          style={{
            transformStyle: "preserve-3d",
            rotateX: ringTiltX,
            rotateY: renderAngle,
          }}
        >
          {items.map((item, index) => {
            const baseAngleItem = index * step;

            const worldAngle = normalizeAngle(
              baseAngleItem + renderAngle
            );
            let diff = worldAngle;
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            const closeness = Math.abs(diff);
            const t = Math.max(0, 1 - closeness / step);

            const isFront = index === frontIndex;
            const isExiting =
              exitIndex !== null &&
              exitIndex === index &&
              exitProgress < 1;

            const isSelected =
              !!activeItem && activeItem.id === item.id;

            // efek hanya muncul kalau TIDAK fast spin & modal tertutup
            const showFrontFx = isFront && !isFastSpin && !isModalOpen;
            const showExitFx = isExiting && !isFastSpin && !isModalOpen;

            // posisi 3D
            const normalTilt = -ringTiltX * t;
            const flatTilt = 0;
            const tiltX =
              normalTilt * (1 - fastSpinT) + flatTilt * fastSpinT;

            const normalRadius = baseRadius + 30 * t;
            const flatRadius = baseRadius - 50;
            const radius =
              normalRadius * (1 - fastSpinT) + flatRadius * fastSpinT;

            const normalScale = 1 + 0.15 * t;
            const flatScale = 1;
            const scale =
              normalScale * (1 - fastSpinT) + flatScale * fastSpinT;

            // ====== SHADOW & OUTLINE ======
            const baseShadow = "0 18px 45px rgba(0,0,0,0.75)";
            let boxShadow = baseShadow;

            let outline = "none";
            let outlineOffset = 0;

            // FRONT CARD: outline normal, glow tipis
            if (showFrontFx) {
              outline = "2px solid rgba(166,255,162,0.9)";
              outlineOffset = 1;

              boxShadow +=
                ",0 0 22px rgba(46,200,62,0.25),0 0 44px rgba(46,200,62,0.18)";
            }

            // EXIT CARD: beam + shockwave pecah
            if (showExitFx) {
              const beam = 1 - exitProgress;

              const easedBeam = Math.pow(beam, 1.1);

              const radiusBeam = 160 * easedBeam + 30;
              const alphaBeam = 0.5 * easedBeam + 0.2;

              boxShadow += `,0 0 ${radiusBeam}px rgba(46,200,62,${alphaBeam})`;

              const outlineAlpha = 0.9 * beam;
              outline = `2px solid rgba(166,255,162,${outlineAlpha})`;
              outlineOffset = 2 + 10 * easedBeam;
            }

            // EXIT SHOCKWAVE (blur only)
            const showShockwave =
              showExitFx && (1 - exitProgress) > 0.02;
            const shock = 1 - exitProgress;

            const modalMelt =
              isModalOpen && (!isSelected || !isFront);
            const isShaking =
              isModalOpen && isSelected && isFront;

            return (
              <motion.div
                key={item.id}
                className="absolute left-1/2 top-1/2 flex h-[260px] w-[190px] md:h-[320px] md:w-[220px] -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none items-end rounded-[26px] bg-[#020617]/40 backdrop-blur-md"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `
                    translateX(var(--shakeX, 0px))
                    rotateY(${baseAngleItem}deg)
                    rotateX(${tiltX}deg)
                    translateZ(${radius}px)
                    scale(${scale})
                  `,
                  border: "1px solid rgba(10,20,30,0.7)",
                  outline,
                  outlineOffset,
                  boxShadow,
                  ["--shakeX" as any]: "0px",
                }}
                onMouseEnter={() => handleCardMouseEnter(index)}
                onMouseLeave={handleCardMouseLeave}
                onClick={() => handleCardClick(item, index)}
                animate={{
                  ["--shakeX" as any]: isShaking
                    ? [
                        "0px",
                        "-6px",
                        "6px",
                        "-4px",
                        "4px",
                        "-2px",
                        "2px",
                        "0px",
                      ]
                    : "0px",
                  opacity: modalMelt ? [1, 0.9, 0.0] : 1,
                  filter: modalMelt
                    ? ["blur(0px)", "blur(4px)", "blur(10px)"]
                    : "blur(0px)",
                }}
                transition={{
                  ["--shakeX" as any]: isShaking
                    ? {
                        duration: 0.45,
                        ease: "easeInOut",
                      }
                    : { duration: 0.2 },
                  opacity: {
                    duration: modalMelt ? 0.6 : 0.25,
                    ease: "easeOut",
                  },
                  filter: {
                    duration: modalMelt ? 0.6 : 0.25,
                    ease: "easeOut",
                  },
                }}
              >
                {/* EXIT SHOCKWAVE */}
                {showShockwave && !isModalOpen && (
                  <div
                    className="pointer-events-none absolute left-1/2 top-1/2"
                    style={{
                      width: "220px",
                      height: "290px",
                      transform: `
                        translate(-50%, -50%)
                        scale(${1 + shock * 1.8})
                      `,
                      opacity: 0.55 * shock,
                      background:
                        "radial-gradient(circle, rgba(46,200,62,0.75) 0%, rgba(46,200,62,0.35) 35%, transparent 70%)",
                      filter: "blur(10px)",
                      zIndex: 0,
                    }}
                  />
                )}

                {/* IMAGE */}
                <div className="absolute inset-[1px] overflow-hidden rounded-[25px] z-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                </div>

                {/* TEXT + CTA */}
                <div className="relative z-10 m-5 flex w-full flex-col gap-2">
                  <div className="text-xs font-medium uppercase tracking-[0.28em] text-slate-200/70">
                    {item.subtitle}
                  </div>
                  <div className="text-base font-semibold text-slate-50">
                    {item.title}
                  </div>

                  {showFrontFx && (
                    <motion.button
                      type="button"
                      className="mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-black"
                      style={{
                        background:
                          "linear-gradient(90deg, #2EC83E, #35E5BF, #A6FFA2)",
                        color: "#03310f",
                      }}
                      animate={
                        fastSpinT < 0.8
                          ? {
                              boxShadow: [
                                "0 0 0 rgba(46,200,62,0)",
                                "0 0 14px rgba(46,200,62,0.5)",
                                "0 0 22px rgba(46,200,62,0.35)",
                                "0 0 10px rgba(46,200,62,0.45)",
                                "0 0 0 rgba(46,200,62,0)",
                              ],
                              scale: [
                                1,
                                1.04,
                                1.02,
                                1.05,
                                1,
                              ],
                            }
                          : {
                              boxShadow:
                                "0 0 0 rgba(0,0,0,0)",
                              scale: 1,
                            }
                      }
                      transition={
                        fastSpinT < 0.8
                          ? {
                              duration: 1.8,
                              repeat: Infinity,
                              repeatType: "loop",
                            }
                          : { duration: 0.25 }
                      }
                    >
                      {item.cta}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
