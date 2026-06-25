import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wrench, Monitor, Headphones, Wifi, Shield, Cloud, Mail, Star } from 'lucide-react';
import { api } from '../lib/api';
import { PageLoader } from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

const iconMap = {
  monitor: Monitor, headphones: Headphones, server: Wrench, network: Wifi,
  wifi: Wifi, shield: Shield, 'shield-check': Shield, cloud: Cloud,
  mail: Mail, printer: Wrench, package: Wrench, 'graduation-cap': Star, wrench: Wrench,
};

function ServiceIcon({ name, className }) {
  const Icon = iconMap[name] || Wrench;
  return <Icon className={className} />;
}

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get('/services?active=true'),
      api.get('/services/categories'),
    ])
      .then(([svcRes, catRes]) => {
        setServices(svcRes.data);
        setCategories(catRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <ErrorState message={error} onRetry={load} />
    </div>
  );

  const filtered = activeCategory === 'all'
    ? services
    : services.filter(s => s.category_slug === activeCategory);

  const grouped = filtered.reduce((acc, svc) => {
    const key = svc.category_name;
    if (!acc[key]) acc[key] = [];
    acc[key].push(svc);
    return acc;
  }, {});

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Our Services</h1>
          <p className="text-gray-500 max-w-2xl">
            Comprehensive IT solutions for businesses of all sizes. From help desk to enterprise infrastructure.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-10">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-150 ${
              activeCategory === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-700'
            }`}
          >
            All Services
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-150 ${
                activeCategory === cat.slug
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No services found" message="Try selecting a different category." />
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([catName, svcs]) => (
              <div key={catName}>
                <h2 className="text-xl font-semibold text-gray-900 mb-6 pb-3 border-b border-gray-200">
                  {catName}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {svcs.map(svc => (
                    <Link
                      key={svc.id}
                      to={`/services/${svc.slug}`}
                      className="card hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
                    >
                      <div className="card-body">
                        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors duration-200">
                          <ServiceIcon name={svc.icon} className="w-5 h-5 text-primary-600" />
                        </div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2 group-hover:text-primary-700 transition-colors duration-150">
                          {svc.title}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-3">{svc.description}</p>
                        <div className="mt-4 flex items-center text-sm text-primary-600 font-medium">
                          Learn more <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform duration-150" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
