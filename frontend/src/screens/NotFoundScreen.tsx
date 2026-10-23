import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { ArrowLeft, Home, Wrench, PhoneCall } from 'lucide-react';

export const NotFoundScreen: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <SEO
        title="Page Not Found (404) | IT Kingdom Bengaluru"
        description="The requested page could not be found. Return to IT Kingdom home page to book a laptop repair or explore our IT support services in Bengaluru."
        noIndex={true}
      />
      <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 shadow-lg text-center space-y-6">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 bg-orange-100 dark:bg-orange-950/60 px-3 py-1 rounded-full border border-orange-200 dark:border-orange-900/50">
          HTTP 404 Error
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          The page you requested does not exist, has been moved, or is temporarily unavailable. 
          Please check the URL or return to our core service catalog.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004493] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors shadow-sm"
          >
            <Home className="size-4" />
            <span>Return to Home</span>
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-750 text-[#0059bb] dark:text-blue-400 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors border border-blue-100 dark:border-slate-700"
          >
            <Wrench className="size-4" />
            <span>Browse Services</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-750 text-[#0059bb] dark:text-blue-400 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors border border-blue-100 dark:border-slate-700"
          >
            <PhoneCall className="size-4" />
            <span>Contact Support</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundScreen;
