'use client';

import { Gift, Sparkles, Sun, Wind } from 'lucide-react';
import { BRAND_HIGHLIGHTS } from '@/lib/data';
import { Reveal } from '@/components/Reveal';
import { BrandHighlight } from '@/types';

function HighlightIcon({ name }: { name: BrandHighlight['iconName'] }) {
  const className = 'h-6 w-6 stroke-[1.3] text-deep-teal';
  switch (name) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'sun':
      return <Sun className={className} />;
  }
}

export function BrandHighlightsSection() {
  return (
    <section className="bg-light-blue/65 py-16 lg:py-24 border-y border-baby-blue/60">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_HIGHLIGHTS.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.08}>
              <div className="flex flex-col items-center text-center space-y-3 px-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-soft-white shadow-xs border border-baby-blue">
                  <HighlightIcon name={item.iconName} />
                </div>
                <h3 className="font-serif text-2xl font-normal text-deep-teal">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-soft-charcoal/75 max-w-xs">
                  {item.subtitle}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
