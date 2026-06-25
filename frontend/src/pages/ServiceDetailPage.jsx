import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Phone, Mail, Wrench, Monitor, Headphones, Wifi, Shield, Cloud, Star } from 'lucide-react';
import { api } from '../lib/api';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';

const iconMap = {
  monitor: Monitor, headphones: Headphones, server: Wrench, network: Wifi,
  wifi: Wifi, shield: Shield, 'shield-check': Shield, cloud: Cloud,
  mail: Mail, printer: Wrench, package: Wrench, 'graduation-cap': Star, wrench: Wrench,
};

function ServiceIcon({ name, className }) {
  const Icon = iconMap[name] || Wrench;
  return <Icon className={className} />;
}

const benefits = [
  'Certified professionals with proven track records',
  'Detailed project documentation included',
  'Post-service follow-up and support',
  'Competitive, transparent pricing',
  'Scalable to your business needs',
];

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    api.get(`/services/slug/${slug}`)
      .then(res => setService(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [slug]);

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <ErrorState message={error} onRetry={load} />
    </div>
  );
  if (!service) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <Link to="/services" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-8 transition-colors duration-150">
        <ArrowLeft className="w-4 h-4" /> Back to Services
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-body">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <ServiceIcon name={service.icon} className="w-7 h-7 text-primary-600" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-primary-600 uppercase tracking-widest mb-1">
                    {service.category_name}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">{service.title}</h1>
                </div>
              </div>

              <p className="text-gray-600 leading-relaxed mb-8">{service.description}</p>

              <h2 className="text-lg font-semibold text-gray-900 mb-4">What's Included</h2>
              <ul className="space-y-3">
                {benefits.map(b => (
                  <li key={b} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <div className="card-body">
              <h3 className="text-base font-semibold text-gray-900 mb-4">Ready to Get Started?</h3>
              <p className="text-sm text-gray-500 mb-5">
                Contact us today for a free consultation and custom quote for {service.title}.
              </p>
              <Link to={`/contact?service=${service.id}`} className="btn-primary w-full justify-center mb-3">
                Request a Quote
              </Link>
              <Link to="/contact" className="btn-secondary w-full justify-center">
                General Inquiry
              </Link>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact Us Directly</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  (800) 555-TECH
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  info@americastechsvc.com
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-primary-50 border-primary-100">
            <div className="card-body">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Browse All Services</h3>
              <p className="text-xs text-gray-500 mb-3">Explore our full catalog of IT solutions.</p>
              <Link to="/services" className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors duration-150">
                View All Services →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
