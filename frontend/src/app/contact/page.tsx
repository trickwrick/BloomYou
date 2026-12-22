'use client';

import { FormEvent, useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { submitContact } from '@/lib/api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');

    try {
      const res = await submitContact({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        type: 'contact',
      });
      setStatus('success');
      setFeedback(res.message);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error ? err.message : 'Unable to send message.'
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1 bg-gradient-to-b from-light-blue/50 to-soft-white py-12 lg:py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-10">
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
                Get in Touch
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
                Contact Us
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-soft-charcoal/80">
                Have a question about our candles, custom gifting, or an order?
                Send us a note and we&apos;ll get back to you soon.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-baby-blue bg-soft-white p-6 text-sm">
              <div className="flex items-center gap-3 text-deep-teal">
                <Mail className="h-4 w-4 shrink-0" />
                <span>hello@bloomyou.example</span>
              </div>
              <div className="flex items-center gap-3 text-muted-grey">
                <MapPin className="h-4 w-4 shrink-0 text-deep-teal" />
                <span>BloomYou Studio, Jaipur</span>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 space-y-5 rounded-2xl border border-baby-blue bg-soft-white p-6 sm:p-8 shadow-xs"
          >
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Elena Vance"
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@example.com"
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
              />
            </div>

            {feedback && (
              <p
                className={`rounded-xl px-4 py-3 text-xs ${
                  status === 'success'
                    ? 'bg-light-blue text-deep-teal'
                    : 'bg-red-50 text-red-700'
                }`}
                role="status"
              >
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-deep-teal px-6 py-3.5 text-sm font-medium text-soft-white transition-colors hover:bg-deep-teal/90 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {status === 'loading' ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
