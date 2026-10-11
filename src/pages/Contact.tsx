import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../services/supabase';

interface RestaurantSettings {
  id: number;
  restaurant_name: string | null;
  phone: string | number | null;
  whatsapp: string | number | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  about: string | null;
  instagram: string | null;
  facebook: string | null;
  updated_at: string | null;
  tagline: string | null;
}

export const Contact: React.FC = () => {
  const [info, setInfo] = useState<RestaurantSettings | null>(null);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // ==========================================
  // LOAD RESTAURANT SETTINGS FROM SUPABASE
  // ==========================================
  const loadRestaurantInfo = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('restaurant_settings')
        .select(`
          id,
          restaurant_name,
          phone,
          whatsapp,
          email,
          address,
          hours,
          about,
          instagram,
          facebook,
          updated_at,
          tagline
        `)
        .eq('id', 1)
        .maybeSingle();

      if (fetchError) {
        console.error('Restaurant settings error:', fetchError);
        setError(fetchError.message);
        setInfo(null);
        return;
      }

      if (!data) {
        setError('Restaurant details are not available.');
        setInfo(null);
        return;
      }

      setInfo(data);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Something went wrong while loading restaurant details.');
      setInfo(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurantInfo();

    const sync = () => {
      loadRestaurantInfo();
    };

    window.addEventListener('kushwah-info-update', sync);

    return () => {
      window.removeEventListener('kushwah-info-update', sync);
    };
  }, []);

  // ==========================================
  // SUBMIT CONTACT MESSAGE
  // ==========================================
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError('');
    setSubmitted(false);

    const cleanName = name.trim();
    const cleanContact = contact.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }

    if (!cleanContact) {
      setError('Please enter your phone number or email.');
      return;
    }

    if (!cleanMessage) {
      setError('Please enter your message.');
      return;
    }

    if (cleanName.length > 100) {
      setError('Name is too long.');
      return;
    }

    if (cleanContact.length > 150) {
      setError('Phone/email is too long.');
      return;
    }

    if (cleanMessage.length > 2000) {
      setError('Message is too long.');
      return;
    }

    try {
      setSubmitting(true);

      const { error: insertError } = await supabase
        .from('contact_messages')
        .insert({
          name: cleanName,
          contact: cleanContact,
          message: cleanMessage,
        });

      if (insertError) {
        console.error(
          'Contact message error:',
          insertError
        );

        setError(
          'Message could not be sent. Please try again.'
        );

        return;
      }

      setSubmitted(true);

      setName('');
      setContact('');
      setMessage('');

      setTimeout(() => {
        setSubmitted(false);
      }, 4000);
    } catch (err) {
      console.error('Unexpected submit error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // FORMAT PHONE NUMBER
  // ==========================================
  const phoneNumber =
    info?.phone !== null && info?.phone !== undefined
      ? String(info.phone)
      : '';

  const whatsappNumber =
    info?.whatsapp !== null &&
    info?.whatsapp !== undefined
      ? String(info.whatsapp).replace(/[^0-9]/g, '')
      : '';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">

      {/* ==========================================
          HEADER
      ========================================== */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900">
          Get in Touch
        </h1>

        <p className="text-gray-500 max-w-2xl mx-auto">
          Have a question, feedback, or want to place an
          order? Contact Kushwah Fast Food.
        </p>
      </div>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ==========================================
            RESTAURANT DETAILS
        ========================================== */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">

          <h2 className="text-2xl font-black text-gray-900 mb-6">
            Location & Contact Us
          </h2>

          {/* LOADING */}
          {loading && (
            <div className="space-y-5 animate-pulse">
              <div className="h-20 bg-gray-100 rounded-2xl" />
              <div className="h-16 bg-gray-100 rounded-2xl" />
              <div className="h-16 bg-gray-100 rounded-2xl" />
              <div className="h-16 bg-gray-100 rounded-2xl" />
            </div>
          )}

          {/* ERROR */}
          {!loading && !info && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-100">

              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />

              <div>
                <p className="font-bold text-red-700">
                  Unable to load restaurant details
                </p>

                <p className="text-sm text-red-600 mt-1">
                  {error || 'Unknown error'}
                </p>

                <button
                  type="button"
                  onClick={loadRestaurantInfo}
                  className="mt-3 px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition"
                >
                  Try Again
                </button>
              </div>

            </div>
          )}

          {/* RESTAURANT DATA */}
          {!loading && info && (
            <div className="space-y-5">

              {/* RESTAURANT NAME */}
              <div>
                <p className="text-sm text-gray-500">
                  Restaurant
                </p>

                <p className="text-lg font-black text-gray-900 mt-1">
                  {info.restaurant_name ||
                    'Kushwah Fast Food'}
                </p>

                {info.tagline && (
                  <p className="text-sm text-gray-500 mt-1">
                    {info.tagline}
                  </p>
                )}
              </div>

              {/* ADDRESS */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#4AB4D9]/10 shrink-0">
                  <MapPin className="w-5 h-5 text-[#4AB4D9]" />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Store Address
                  </p>

                  <p className="text-gray-900 font-bold mt-1">
                    {info.address ||
                      'Address not available'}
                  </p>
                </div>
              </div>

              {/* PHONE */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#4AB4D9]/10 shrink-0">
                  <Phone className="w-5 h-5 text-[#4AB4D9]" />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Phone Number
                  </p>

                  {phoneNumber ? (
                    <a
                      href={`tel:${phoneNumber}`}
                      className="text-[#4AB4D9] font-bold hover:underline"
                    >
                      {phoneNumber}
                    </a>
                  ) : (
                    <p className="text-gray-500 mt-1">
                      Not available
                    </p>
                  )}
                </div>
              </div>

              {/* WHATSAPP */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-green-500/10 shrink-0">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    WhatsApp Fast Order
                  </p>

                  {whatsappNumber ? (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-500 font-bold hover:underline"
                    >
                      Chat on WhatsApp
                    </a>
                  ) : (
                    <p className="text-gray-500 mt-1">
                      Not available
                    </p>
                  )}
                </div>
              </div>

              {/* EMAIL */}
              {info.email && (
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-[#4AB4D9]/10 shrink-0">
                    <Send className="w-5 h-5 text-[#4AB4D9]" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Email
                    </p>

                    <a
                      href={`mailto:${info.email}`}
                      className="text-[#4AB4D9] font-bold hover:underline break-all"
                    >
                      {info.email}
                    </a>
                  </div>
                </div>
              )}

              {/* HOURS */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#4AB4D9]/10 shrink-0">
                  <Clock className="w-5 h-5 text-[#4AB4D9]" />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Operating Hours
                  </p>

                  <p className="text-gray-900 font-bold mt-1">
                    {info.hours ||
                      'Hours not available'}
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* PICKUP POLICY */}
          <div className="mt-8 p-5 rounded-2xl bg-gray-50 border border-gray-100">

            <h3 className="font-black text-gray-900 mb-2">
              Counter Pickup Policy
            </h3>

            <p className="text-sm text-gray-600 leading-relaxed">
              Please arrive around your selected pickup time.
              Your order will be prepared fresh and kept ready
              for pickup at the restaurant counter.
            </p>

          </div>

        </div>

        {/* ==========================================
            CONTACT FORM
        ========================================== */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">

          <h2 className="text-2xl font-black text-gray-900 mb-2">
            Send Us a Message
          </h2>

          <p className="text-gray-500 mb-6">
            Send us your feedback, query, or message.
          </p>

          {/* SUCCESS */}
          {submitted ? (
            <div className="min-h-[350px] flex flex-col items-center justify-center text-center">

              <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-5">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>

              <h3 className="text-2xl font-black text-gray-900">
                Message Received!
              </h3>

              <p className="text-gray-500 mt-2 max-w-sm">
                Thank you for contacting Kushwah Fast Food.
                We have received your message.
              </p>

            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* FORM ERROR */}
              {error && info && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-100">

                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />

                  <p className="text-sm font-medium text-red-600">
                    {error}
                  </p>

                </div>
              )}

              {/* NAME */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Name
                </label>

                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  placeholder="Enter your name"
                  maxLength={100}
                  disabled={submitting}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#4AB4D9] focus:ring-2 focus:ring-[#4AB4D9]/10 transition disabled:bg-gray-100"
                />
              </div>

              {/* CONTACT */}
              <div>
                <label
                  htmlFor="contact-info"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Phone / Email
                </label>

                <input
                  id="contact-info"
                  type="text"
                  value={contact}
                  onChange={(e) =>
                    setContact(e.target.value)
                  }
                  placeholder="Enter phone number or email"
                  maxLength={150}
                  disabled={submitting}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#4AB4D9] focus:ring-2 focus:ring-[#4AB4D9]/10 transition disabled:bg-gray-100"
                />
              </div>

              {/* MESSAGE */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-bold text-gray-700 mb-2"
                >
                  Message / Feedback / Query
                </label>

                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) =>
                    setMessage(e.target.value)
                  }
                  placeholder="Write your message..."
                  maxLength={2000}
                  rows={6}
                  disabled={submitting}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none resize-none focus:border-[#4AB4D9] focus:ring-2 focus:ring-[#4AB4D9]/10 transition disabled:bg-gray-100"
                />
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#4AB4D9] text-white font-black hover:bg-[#399fca] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                  </>
                )}
              </button>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};