'use client';

import { FormEvent, useState } from 'react';
import { MapPin } from 'lucide-react';

export function PincodeBar() {
  const [editing, setEditing] = useState(false);
  const [pincode, setPincode] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('bloomyou_pincode') || '';
  });
  const [input, setInput] = useState(pincode);
  const [error, setError] = useState('');

  function handleCheck(e: FormEvent) {
    e.preventDefault();
    const cleaned = input.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Enter a valid 6-digit pincode');
      return;
    }
    setError('');
    setPincode(cleaned);
    localStorage.setItem('bloomyou_pincode', cleaned);
    setEditing(false);
  }

  return (
    <div className="w-full border-b border-baby-blue/60 bg-warm-ivory/80 px-4 py-2 text-center">
      {!editing ? (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-soft-charcoal">
          <MapPin className="h-3.5 w-3.5 text-deep-teal" />
          {pincode ? (
            <>
              <span>
                Delivering to <strong>{pincode}</strong> · Est. 3–5 days
              </span>
              <button
                type="button"
                onClick={() => {
                  setInput(pincode);
                  setEditing(true);
                }}
                className="ml-1 font-medium text-deep-teal underline underline-offset-2"
              >
                Change
              </button>
            </>
          ) : (
            <>
              <span className="font-medium">Enter Pincode -</span>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-deep-teal underline underline-offset-2 hover:opacity-75"
              >
                to check delivery
              </button>
            </>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleCheck}
          className="mx-auto flex max-w-xs items-center justify-center gap-2"
        >
          <input
            type="text"
            maxLength={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 302001"
            aria-label="Enter 6-digit pincode"
            className="w-28 rounded-full border border-deep-teal/25 bg-soft-white px-3 py-1 text-xs text-soft-charcoal focus:border-deep-teal focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-deep-teal px-3.5 py-1 text-xs font-medium text-soft-white"
          >
            Check
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setError('');
            }}
            className="text-xs text-muted-grey hover:text-deep-teal"
          >
            Cancel
          </button>
          {error && <span className="text-[11px] text-red-600">{error}</span>}
        </form>
      )}
    </div>
  );
}
