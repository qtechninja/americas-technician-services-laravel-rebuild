import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench, Shield, Wifi, Monitor, Cloud, Headphones,
  ArrowRight, CheckCircle, Phone, Mail, Star
} from 'lucide-react';
import { api } from '../lib/api';
import { SkeletonCard } from '../components/ui/Loading';

const iconMap = {
  monitor: Monitor,
  headphones: Headphones,
  server: Wrench,
  network: Wifi,
  wifi: Wifi,
  shield: Shield,
  'shield-check': Shield,
  cloud: Cloud,
  mail: Mail,
  printer: Wrench,
  package: Wrench,
  'graduation-cap': Star,
};

function ServiceIcon({ name, className = 'w-6 h-6' }) {
  const Icon = iconMap[name] || Wrench;
  return <Icon className={className} />;
}

const stats = [
  { label: 'Clients Served', value: '500+' },
  { label: 'Years Experience', value: '15+' },
  { label: 'Tech Certifications', value: '200+' },
  { label: 'Uptime SLA', value: '99.9%' },
];

const whyUs = [
  'Certified engineers — CompTIA, Microsoft, Cisco',
  'Same-day response for critical issues',
  'Transparent flat-rate pricing — no surprises',
  'Proactive monitoring and reporting',
  'Scalable solutions that grow with your business',
  'US-based support team, always reachable',
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/services?active=true')
      .then(res => setServices(res.data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 bg-primary-600/60 rounded-full text-xs font-semibold uppercase tracking-widest mb-4">
              Enterprise IT Solutions
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Reliable IT Support for Growing Businesses
            </h1>
            <p className="text-lg text-primary-100 mb-8 leading-relaxed">
              Americas Technician Services delivers certified IT support, network infrastructure,
              hardware services, and cloud solutions — keeping your business running at full speed.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/contact" className="btn-primary bg-white text-primary-700 hover:bg-primary-50 text-base px-6 py-3">
                Get a Free Consultation
              </Link>
              <Link to="/services" className="btn-secondary border-white/30 text-white hover:bg-white/10 text-base px-6 py-3">
                View All Services <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-primary-700 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">What We Do</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              From help desk to enterprise infrastructure — we cover the full technology stack your business depends on.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : services.map(svc => (
                <Link
                  key={svc.id}
                  to={`/services/${svc.slug}`}
                  className="card hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
                >
                  <div className="card-body">
                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors duration-200">
                      <ServiceIcon name={svc.icon} className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="text-xs font-medium text-primary-600 mb-1">{svc.category_name}</div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2 group-hover:text-primary-700 transition-colors duration-150">
                      {svc.title}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{svc.description}</p>
                    <div className="mt-4 flex items-center text-sm text-primary-600 font-medium">
                      Learn more <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </div>
                </Link>
              ))
            }
          </div>

          <div className="text-center mt-8">
            <Link to="/services" className="btn-secondary">
              View All Services <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Businesses Choose Us
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                We're not a big-box IT vendor — we're a specialized team that treats your infrastructure
                like our own. Every engagement comes with a dedicated point of contact and clear SLAs.
              </p>
              <ul className="space-y-3">
                {whyUs.map(item => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Get Started?</h3>
              <p className="text-gray-600 text-sm mb-6">
                Schedule a free 30-minute consultation. We'll assess your current setup and recommend
                a plan that fits your budget and goals.
              </p>
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Phone className="w-4 h-4 text-primary-600" /> (800) 555-TECH
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Mail className="w-4 h-4 text-primary-600" /> info@americastechsvc.com
                </div>
              </div>
              <Link to="/contact" className="btn-primary w-full justify-center">
                Contact Us Today
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-primary-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            Don't let IT problems slow your business down.
          </h2>
          <p className="text-primary-200 mb-8">
            Our team is standing by. Reach out today and get a response within 2 hours.
          </p>
          <Link to="/contact" className="btn-primary bg-white text-primary-700 hover:bg-primary-50 text-base px-8 py-3">
            Request Support Now
          </Link>
        </div>
      </section>
    </div>
  );
}
