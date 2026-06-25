import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, Clock, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { Input, Textarea, Select } from '../components/ui/Input';
import { LoadingSpinner } from '../components/ui/Loading';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', message: '',
    service_id: searchParams.get('service') || '',
    website: '', // honeypot
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get('/services?active=true')
      .then(res => setServices(res.data))
      .catch(() => {});
  }, []);

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.message.trim()) errs.message = 'Message is required';
    else if (form.message.trim().length < 10) errs.message = 'Message must be at least 10 characters';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        message: form.message.trim(),
        service_id: form.service_id || undefined,
        website: form.website,
      });
      setSuccess(true);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  function handleChange(field) {
    return (e) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors(errs => { const n = { ...errs }; delete n[field]; return n; });
    };
  }

  if (success) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h2>
          <p className="text-gray-500 mb-6">
            Thank you for reaching out. We'll get back to you within one business day.
          </p>
          <button
            onClick={() => { setSuccess(false); setForm({ name: '', email: '', phone: '', message: '', service_id: '', website: '' }); }}
            className="btn-secondary"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Contact Us</h1>
          <p className="text-gray-500">Reach out for a free consultation or to get a quote on any service.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-body">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Send us a Message</h2>
                <form onSubmit={handleSubmit} noValidate>
                  {/* Honeypot */}
                  <div className="hidden">
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={handleChange('website')}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <Input
                      label="Full Name *"
                      id="name"
                      placeholder="Jane Smith"
                      value={form.name}
                      onChange={handleChange('name')}
                      error={errors.name}
                      autoComplete="name"
                    />
                    <Input
                      label="Email Address *"
                      id="email"
                      type="email"
                      placeholder="jane@company.com"
                      value={form.email}
                      onChange={handleChange('email')}
                      error={errors.email}
                      autoComplete="email"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <Input
                      label="Phone Number"
                      id="phone"
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={form.phone}
                      onChange={handleChange('phone')}
                      autoComplete="tel"
                    />
                    <Select
                      label="Service of Interest"
                      id="service_id"
                      value={form.service_id}
                      onChange={handleChange('service_id')}
                    >
                      <option value="">— Select a Service —</option>
                      {services.map(svc => (
                        <option key={svc.id} value={svc.id}>{svc.title}</option>
                      ))}
                    </Select>
                  </div>

                  <div className="mb-6">
                    <Textarea
                      label="Message *"
                      id="message"
                      placeholder="Tell us about your IT needs, current setup, team size, and any specific challenges…"
                      value={form.message}
                      onChange={handleChange('message')}
                      error={errors.message}
                      rows={5}
                    />
                  </div>

                  {errors.submit && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                      {errors.submit}
                    </div>
                  )}

                  <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto px-8">
                    {submitting ? (
                      <><LoadingSpinner size="sm" className="mr-2" /> Sending…</>
                    ) : (
                      'Send Message'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card">
              <div className="card-body">
                <h3 className="text-base font-semibold text-gray-900 mb-4">Get in Touch</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-0.5">Phone</div>
                      <div className="text-sm font-medium text-gray-900">(800) 555-TECH</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-0.5">Email</div>
                      <div className="text-sm font-medium text-gray-900">info@americastechsvc.com</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-0.5">Business Hours</div>
                      <div className="text-sm font-medium text-gray-900">Mon–Fri, 8am–6pm CT</div>
                      <div className="text-xs text-gray-500 mt-0.5">Emergency support available 24/7</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card bg-primary-50 border-primary-100">
              <div className="card-body">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Response Commitment</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  We respond to all inquiries within <strong>2 business hours</strong>. For urgent issues, call us directly for immediate assistance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
