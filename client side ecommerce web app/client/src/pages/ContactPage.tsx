import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { contactSchema, ContactFormData } from '../utils/validation';
import { useToast } from '../context/ToastContext';

export const ContactPage: React.FC = () => {
  const { addToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState<'order_support' | 'sports_physiology' | 'wholesale' | 'press'>('order_support');
  const [batchNumber, setBatchNumber] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = contactSchema.safeParse({
      name,
      email,
      department,
      batchNumber,
      message,
    });

    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) errMap[err.path[0].toString()] = err.message;
      });
      setErrors(errMap);
      return;
    }

    setSubmitted(true);
    addToast('success', 'Message Received', 'Your request has been sent to our Austin team.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />

      <div className="border-b border-surface-border pb-6">
        <span className="font-mono text-xs uppercase font-bold tracking-widest text-lime-dim bg-lime-light px-2.5 py-1 rounded border border-lime-primary/40 inline-block mb-2">
          CONTACT OUR TEAM
        </span>
        <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx">
          Contact Kinetic Lab
        </h1>
        <p className="font-sans text-xs text-surface-textMuted mt-1">
          Talk to our sports science team, our Austin shipping desk, or our wholesale team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-surface-card rounded-lg border border-surface-border p-8 shadow-sm">
            {submitted ? (
              <div className="p-8 text-center space-y-4 font-mono text-xs">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-sans font-black text-xl uppercase text-onyx">
                  Message Sent
                </h3>
                <p className="font-sans text-xs text-surface-textMuted max-w-sm mx-auto leading-relaxed">
                  Thank you, <span className="font-bold text-onyx">{name}</span>. A team member from <span className="font-bold text-onyx uppercase">{department.replace('_', ' ')}</span> will read your message and reply to <span className="font-bold text-onyx">{email}</span> within 2 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="bg-onyx text-white hover:bg-onyx-card px-5 py-2.5 rounded uppercase font-bold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Your Name:</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Marcus Vance"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
                    />
                    {errors.name && <p className="text-red-600 text-[11px] mt-0.5">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Contact Email:</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="athlete@domain.com"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx focus:outline-none"
                    />
                    {errors.email && <p className="text-red-600 text-[11px] mt-0.5">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Team:</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as any)}
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx font-mono text-xs focus:border-onyx uppercase"
                    >
                      <option value="order_support">Orders and Tracking</option>
                      <option value="sports_physiology">Sports Science Questions</option>
                      <option value="wholesale">Gyms and Wholesale Orders</option>
                      <option value="press">Media and Sponsorships</option>
                    </select>
                  </div>

                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Batch Number (Optional):</label>
                    <input
                      type="text"
                      value={batchNumber}
                      onChange={(e) => setBatchNumber(e.target.value)}
                      placeholder="e.g. KL-8849"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block uppercase font-bold text-onyx mb-1">Your Message:</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your order, a product, or a partnership..."
                    className="w-full p-3 rounded bg-surface-light border border-surface-border text-onyx font-sans text-xs focus:border-onyx focus:outline-none"
                  />
                  {errors.message && <p className="text-red-600 text-[11px] mt-0.5">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full bg-lime-primary text-onyx hover:bg-lime-hover py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>SEND MESSAGE</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Operating Hours & Hub Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-onyx text-white rounded-lg border border-onyx-border p-6 space-y-6 shadow-md">
            <h3 className="font-sans font-black text-lg uppercase tracking-tight text-white border-b border-onyx-border pb-3">
              Austin Shipping Center
            </h3>

            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-lime-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-surface-border uppercase block font-bold">Our Address</span>
                  <p className="text-white">401 Colorado Street, Suite 1900</p>
                  <p className="text-white">Austin, TX 78701, United States</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-lime-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-surface-border uppercase block font-bold">Phone Number</span>
                  <p className="text-white">+1 (512) 890-4400</p>
                  <span className="text-surface-textMuted text-[10px]">Mon-Fri 7:00 AM - 6:00 PM CST</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-lime-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-surface-border uppercase block font-bold">Email</span>
                  <p className="text-white">triage@kineticlab.io</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-lime-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-surface-border uppercase block font-bold">Shipping Times</span>
                  <p className="text-white">Twice daily: 10:30 AM & 4:30 PM CST</p>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded bg-onyx-card border border-lime-primary/30 text-lime-primary font-mono text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-lime-primary animate-pulse" />
              <span>All systems running normally — no order backlog</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

