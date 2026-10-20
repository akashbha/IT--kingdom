import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { ArrowLeft, Home, Wrench, PhoneCall } from 'lucide-react';

export const NotFoundScreen: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6">
      <SEO
        title="Page Not Found (404) | IT Kingdom"
        description="The page you are looking for could not be found. Browse IT Kingdom laptop repairs, MacBook servicing, networking, and IT hardware support across Bengaluru."
        noIndex={true}
      />
      <div className="max-w-xl w-full bg-white border border-[#e5eeff] rounded-2xl p-8 sm:p-10 shadow-lg text-center space-y-6">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#cd4811] bg-[#ffdbd0] px-3 py-1 rounded-full">
          HTTP 404 Error
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
          Page Not Found (404)
        </h1>
        <p className="text-sm text-[#414754] leading-relaxed">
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
            className="inline-flex items-center gap-2 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
          >
            <Wrench className="size-4" />
            <span>Browse Services</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#0059bb] text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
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
