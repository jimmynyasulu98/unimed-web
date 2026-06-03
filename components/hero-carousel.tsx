"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    title: "Serving Universities Across Malawi",
    caption:
      "Connected services for UNIMA, LUANAR, MUBAS, KUHeS, and the families who keep them moving.",
    image: "/images/unima-ghall-slider.jpg",
    motion: "scale",
    objectPosition: "50% 50%",
    fit: "cover"
  },
  {
    title: "Dependable Healthcare for Your Loved Ones",
    caption:
      "Show your parents and relatives love and care by registering them under Zikomo or Abale covers.",
    image: "/images/zikomo-abale-1.jpg",
    motion: "scale",
    objectPosition: "50% 32%",
    fit: "landscape"
  },
  {
    title: "Retirees and Resignees Covered with Care",
    caption:
      "Comprehensive-ex and Standard-ex available for all retirees and resignees",
    image: "/images/retiree-slider.jpg",
    motion: "scale",
    objectPosition: "50% 28%",
    fit: "cover"
  },
  {
    title: "Trusted by Thousands",
    caption:
      "Has over 35,000 members across all member Universities",
    image: "/images/unima-students-slider.jpg",
    motion: "scale",
    objectPosition: "50% 50%",
    fit: "cover"
  },
  {
    title: "Quality Healthcare for our Community",
    caption:
      "UNIMED is dedicated to the health and well-being of staff, their dependents across member universities.",
    image: "/images/slider-clinic-1.jpg",
    motion: "slide",
    objectPosition: "50% 50%",
    fit: "cover"
  },

  {
    title: "Modern Medical Scheme Operations",
    caption:
      "Purpose-built administration, fast information flow, and responsive service provider coordination.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1800&q=80",
    motion: "rise",
    objectPosition: "50% 50%",
    fit: "cover"
  }
];

const variants = {
  slide: {
    initial: { opacity: 0, x: 90 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -90 }
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },
  scale: {
    initial: { opacity: 0, scale: 1.08 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.96 }
  },
  rise: {
    initial: { opacity: 0, y: 80 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -80 }
  }
};

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const slide = slides[active];
  const animation = variants[slide.motion as keyof typeof variants];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const controls = useMemo(
    () => ({
      next: () => setActive((current) => (current + 1) % slides.length),
      prev: () =>
        setActive((current) => (current - 1 + slides.length) % slides.length)
    }),
    []
  );

  return (
    <section className="relative h-[520px] overflow-hidden md:h-[560px] lg:h-[460px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
      >
        {slides.map((item) => (
          <Image
            alt=""
            className="object-cover"
            fill
            key={item.image}
            loading="eager"
            sizes="100vw"
            src={item.image}
            style={{ objectPosition: item.objectPosition }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          animate={animation.animate}
          className="absolute inset-0"
          exit={animation.exit}
          initial={animation.initial}
          key={slide.title}
          transition={{ duration: 0.85, ease: "easeInOut" }}
        >
          {slide.fit === "portrait" ? (
            <>
              <Image
                alt=""
                aria-hidden="true"
                className="scale-110 object-cover blur-md"
                fill
                priority
                sizes="100vw"
                src={slide.image}
                style={{ objectPosition: slide.objectPosition }}
              />
              <div className="absolute inset-0 bg-brand-navy/20" />
              <Image
                alt={`${slide.title} - ${slide.caption}`}
                className="object-contain object-center"
                fill
                priority
                sizes="100vw"
                src={slide.image}
              />
            </>
          ) : (
            <Image
              alt={`${slide.title} - ${slide.caption}`}
              className="object-cover"
              fill
              priority
              sizes="100vw"
              src={slide.image}
              style={{ objectPosition: slide.objectPosition }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-brand-navy/35 to-black/15" />
        </motion.div>
      </AnimatePresence>
      <div className="container relative z-10 flex h-full items-center">
        <AnimatePresence mode="wait">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="w-[min(92vw,42rem)] rounded-md bg-brand-navy/88 p-6 text-white shadow-soft sm:p-7 md:p-9"
            exit={{ opacity: 0, y: 22 }}
            initial={{ opacity: 0, y: 22 }}
            key={slide.title}
            transition={{ duration: 0.45 }}
          >
            <h1 className="text-balance text-3xl font-black leading-tight md:text-5xl">
              {slide.title}
            </h1>
            <p className="mt-5 text-base  font-medium leading-7 text-white/90">
              {slide.caption}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button variant="gold">
                Learn More <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                className="border-white/70 bg-transparent text-white hover:bg-white hover:text-brand-navy"
                variant="outline"
              >
                For All Provider
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <button
        aria-label="Previous slide"
        className="absolute left-0 top-1/2 z-20 md:left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-brand-blue text-white shadow-lg"
        onClick={controls.prev}
        type="button"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 md:right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-brand-blue text-white shadow-lg"
        onClick={controls.next}
        type="button"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2">
        {slides.map((item, index) => (
          <button
            aria-label={`Go to slide ${index + 1}`}
            className={`h-3 w-3 rounded-full transition ${
              active === index ? "bg-brand-gold" : "bg-white/75"
            }`}
            key={item.title}
            onClick={() => setActive(index)}
            type="button"
          />
        ))}
      </div>
    </section>
  );
}
