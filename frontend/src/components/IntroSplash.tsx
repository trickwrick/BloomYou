'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';

export function IntroSplash() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('bloomyou_intro_seen');
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('bloomyou_intro_seen', '1');
    const timer = setTimeout(() => setVisible(false), 1400);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: '-100%' }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-light-blue via-baby-blue to-soft-white px-6 text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <div className="relative mx-auto h-20 w-48 overflow-hidden rounded-xl bg-baby-blue shadow-md">
              <Image
                src="/logo/bloomyou-logo.jpg"
                alt="BloomYou"
                fill
                priority
                sizes="192px"
                className="object-cover object-center"
              />
            </div>
            <p className="font-serif text-2xl text-deep-teal sm:text-3xl">
              Little moments. Beautifully scented.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
