'use client';

import { FormEvent, useState } from 'react';
import { Mail } from 'lucide-react';
import { submitContact } from '@/lib/api';
import { Reveal } from '@/components/Reveal';

export function NewsletterContactSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setFeedback('');

    try {
      const result = await submitContact({
        email: email.trim(),
        type: 'newsletter',
      });
      setStatus('success');
      setFeedback(result.message);
      setEmail('');
    } catch (error) {
      setStatus('error');
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the server. Please try again later.'
      );
    }
  }

  return (
    <section id="newsletter" className="bg-baby-blue/45 py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
        <Reveal>
          <p className="text-xs tracking-[0.2em] uppercase text-deep-teal/75 mb-3">
            Stay Connected
          </p>
          <h2 className="font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
            Stay Close to the Little Things.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-soft-charcoal/80">
            Receive quiet notes on seasonal collections, gifting editions, and
            calm living inspiration.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="flex-1 rounded-full border border-deep-teal/20 bg-soft-white px-5 py-3.5 text-sm text-soft-charcoal placeholder:text-muted-grey focus:border-deep-teal focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="rounded-full bg-deep-teal px-7 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all duration-300 hover:bg-deep-teal/90 disabled:opacity-60"
            >
              {status === 'loading' ? 'Sending...' : 'Subscribe'}
            </button>
          </form>

          {feedback && (
            <p
              className={`mt-4 text-sm ${
                status === 'success' ? 'text-deep-teal' : 'text-red-700'
              }`}
              role="status"
            >
              {feedback}
            </p>
          )}

          <div className="mt-8 pt-6 border-t border-deep-teal/10">
            <a
              href="mailto:hello@bloomyou.example"
              className="inline-flex items-center gap-2 text-sm text-deep-teal underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              <Mail className="h-4 w-4 stroke-[1.5]" />
              Contact Us Directly
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
