"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    title: "Quality Healthcare for the UNIMA Community",
    caption:
      "UNIMED is dedicated to the health and well-being of staff, their dependents across UNIMA member universities.",
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1800&q=80",
    motion: "slide"
  },
  {
    title: "Reliable Cover, Clear Support",
    caption:
      "A dependable scheme designed around everyday access, transparent claims, and member care.",
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1800&q=80",
    motion: "fade"
  },
  {
    title: "Serving Universities Across Malawi",
    caption:
      "Connected services for UNIMA, LUANAR, MUBAS, KUHeS, and the families who keep them moving.",
    image:
      "https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=1800&q=80",
    motion: "scale"
  },
  {
    title: "Modern Medical Scheme Operations",
    caption:
      "Purpose-built administration, fast information flow, and responsive service provider coordination.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1800&q=80",
    motion: "rise"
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
    }, 5200);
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
      <AnimatePresence mode="wait">
        <motion.div
          animate={animation.animate}
          className="absolute inset-0"
          exit={animation.exit}
          initial={animation.initial}
          key={slide.title}
          transition={{ duration: 0.85, ease: "easeInOut" }}
        >
          <Image
            alt={`${slide.title} - ${slide.caption}`}
            className="object-cover"
            fill
            priority
            sizes="100vw"
            src={slide.image}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-brand-navy/35 to-black/15" />
        </motion.div>
      </AnimatePresence>
      <div className="container relative z-10 flex h-full items-center">
        <AnimatePresence mode="wait">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl rounded-md bg-brand-navy/88 p-7 text-white shadow-soft md:p-9"
            exit={{ opacity: 0, y: 22 }}
            initial={{ opacity: 0, y: 22 }}
            key={slide.title}
            transition={{ duration: 0.45 }}
          >
            <h1 className="text-3xl font-black leading-tight md:text-5xl">
              {slide.title}
            </h1>
            <p className="mt-5 text-base font-medium leading-7 text-white/90">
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
        className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-brand-blue text-white shadow-lg"
        onClick={controls.prev}
        type="button"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-brand-blue text-white shadow-lg"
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
