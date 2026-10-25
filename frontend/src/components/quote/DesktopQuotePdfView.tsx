import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Printer, Download, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/button';

export interface QuotePdfData {
  ref: string;
  received: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  location: string;
  primaryUsage: string;
  configPref: string;
  workloadTier: string;
  quantity: number | string;
  cpu: string;
  motherboard: string;
  ram: string;
  primaryStorage: string;
  secondaryStorage?: string;
  gpu: string;
  psu: string;
  cabinet: string;
  cooling: string;
  monitor: string;
  peripherals: string;
  connectivity: string;
  osSoftware: string;
  warranty: string;
  delivery: string;
  requiredDate?: string;
  additionalNotes?: string;
  gst?: string;
}

interface DesktopQuotePdfViewProps {
  quote: QuotePdfData;
  onBack?: () => void;
  showBack?: boolean;
}

export const DesktopQuotePdfView: React.FC<DesktopQuotePdfViewProps> = ({
  quote,
  onBack,
  showBack = true,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-100 dark:bg-slate-950 min-h-screen py-8 px-4 sm:px-6 print:p-0 print:bg-white text-slate-800 dark:text-slate-200">
      {/* Top action toolbar (Hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 print:hidden">
        {showBack && onBack ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="flex items-center justify-center gap-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:white border-slate-200 dark:border-slate-700 cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Dashboard</span>
          </Button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handlePrint}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004799] text-white shadow-xs cursor-pointer"
          >
            <Printer className="size-4" />
            <span>Print / Save as PDF</span>
          </Button>
        </div>
      </div>

      {/* Main Printable Document Card */}
      <div className="max-w-4xl mx-auto bg-white rounded-xl sm:rounded-2xl shadow-xl print:shadow-none border border-slate-200 print:border-none p-4 sm:p-8 md:p-12 print:p-0">
        {/* Header */}
        <div className="border-b-2 border-[#0059bb] pb-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <BrandLogo variant="light" size="header" animated={false} alt="IT KINGDOM" />
              </div>
              <p className="text-xs text-slate-500 mt-2 font-medium">
                Bengaluru IT Hardware Sales, Custom Workstations & Component Solutions
              </p>
              <p className="text-[11px] text-slate-400">
                HQ: 4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060
              </p>
            </div>

            <div className="sm:text-right shrink-0">
              <span className="inline-block px-3 py-1 bg-[#0059bb] text-white font-mono font-bold text-xs rounded-md uppercase tracking-wider">
                Quotation Specification
              </span>
              <p className="text-xs text-slate-500 mt-2">
                Date: <strong className="text-slate-800">{quote.received}</strong>
              </p>
              <p className="text-xs text-slate-500">
                Status: <strong className="text-[#0059bb]">{quote.status || 'New'}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Customer & Quote Summary Banner */}
        <div className="bg-[#eff6ff] border border-[#bfdbfe] rounded-xl p-5 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 text-xs">
              <p className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                Customer Information
              </p>
              <p className="font-bold text-sm text-slate-900">{quote.name}</p>
              <p className="text-slate-700">
                Phone: <span className="font-semibold">{quote.phone}</span>
              </p>
              <p className="text-slate-700">
                Email: <span className="font-semibold">{quote.email || 'N/A'}</span>
              </p>
              {quote.company && (
                <p className="text-slate-700">
                  Company: <span className="font-semibold">{quote.company}</span>
                </p>
              )}
              <p className="text-slate-700">
                Delivery Location: <span className="font-semibold">{quote.location}</span>
              </p>
              {quote.gst && (
                <p className="text-slate-700">
                  GSTIN / Billing: <span className="font-semibold">{quote.gst}</span>
                </p>
              )}
            </div>

            <div className="space-y-1 text-xs sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-blue-200">
              <p className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                Reference & Order Quantity
              </p>
              <p className="font-mono font-bold text-lg text-[#0059bb]">{quote.ref}</p>
              <p className="text-slate-700">
                Quantity: <strong className="text-slate-900 text-sm">{quote.quantity} Desktop Unit(s)</strong>
              </p>
              <p className="text-slate-700">
                Performance Tier: <strong className="text-[#0059bb]">{quote.workloadTier}</strong>
              </p>
              <p className="text-slate-700">
                Primary Usage: <strong className="text-slate-900">{quote.primaryUsage}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Specification Tables */}
        <div className="space-y-6">
          {/* Section 1 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              1. Requirement & Workload Profile
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Primary Usage</td>
                  <td className="py-2 text-slate-900 font-bold">{quote.primaryUsage}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Configuration Preference</td>
                  <td className="py-2 text-slate-800">{quote.configPref}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Performance Tier</td>
                  <td className="py-2 text-[#0059bb] font-bold">{quote.workloadTier}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Quantity</td>
                  <td className="py-2 text-slate-900 font-semibold">{quote.quantity} Desktop(s)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 2 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              2. Processor & Motherboard
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Processor (CPU)</td>
                  <td className="py-2 text-slate-900 font-semibold">{quote.cpu || 'Recommend best option'}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Motherboard Preference</td>
                  <td className="py-2 text-slate-800">{quote.motherboard || 'Recommend compatible chipset'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 3 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              3. Memory & Storage
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">RAM Capacity & Type</td>
                  <td className="py-2 text-slate-900 font-semibold">{quote.ram}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Primary Storage (OS/Apps)</td>
                  <td className="py-2 text-slate-800">{quote.primaryStorage}</td>
                </tr>
                {quote.secondaryStorage && quote.secondaryStorage !== 'None' && (
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-medium">Secondary Storage</td>
                    <td className="py-2 text-slate-800">{quote.secondaryStorage}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Section 4 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              4. Graphics, Power Supply & Cooling
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Graphics Card (GPU)</td>
                  <td className="py-2 text-slate-900 font-semibold">{quote.gpu}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Power Supply (PSU)</td>
                  <td className="py-2 text-slate-800">{quote.psu}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Cabinet / Chassis</td>
                  <td className="py-2 text-slate-800">{quote.cabinet}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">CPU Cooling</td>
                  <td className="py-2 text-slate-800">{quote.cooling}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 5 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              5. Peripherals, Connectivity & Software
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Monitor / Display</td>
                  <td className="py-2 text-slate-800">{quote.monitor}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Keyboard & Mouse</td>
                  <td className="py-2 text-slate-800">{quote.peripherals}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Wi-Fi / Bluetooth</td>
                  <td className="py-2 text-slate-800">{quote.connectivity}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Operating System & Software</td>
                  <td className="py-2 text-slate-800">{quote.osSoftware}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 6 */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider border-b border-slate-200 pb-2 mb-3">
              6. Warranty, Logistics & Additional Requirements
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="w-1/3 py-2 text-slate-500 font-medium">Warranty Preference</td>
                  <td className="py-2 text-slate-800">{quote.warranty}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500 font-medium">Delivery & Installation</td>
                  <td className="py-2 text-slate-800">{quote.delivery}</td>
                </tr>
                {quote.requiredDate && (
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-medium">Target Ready Date</td>
                    <td className="py-2 text-slate-800 font-semibold">{quote.requiredDate}</td>
                  </tr>
                )}
                {quote.additionalNotes && (
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-medium">Additional Requirements</td>
                    <td className="py-2 text-slate-800 whitespace-pre-wrap">{quote.additionalNotes}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notice & Disclaimer */}
        <div className="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
          <p className="font-bold flex items-center gap-1.5 mb-1 text-amber-950">
            <CheckCircle2 className="size-4 text-amber-700 shrink-0" />
            Quotation Request Notice
          </p>
          <p>
            This document represents a custom desktop PC quotation request submitted to IT Kingdom. It is
            not a confirmed sales invoice or immediate payment receipt. Our engineering desk verifies socket
            compatibility, current wholesale supply prices, and component availability before generating
            your confirmed estimate with 18% GST tax invoice and manufacturer warranty terms.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500 space-y-1">
          <p className="font-semibold text-slate-700">IT Kingdom Bengaluru</p>
          <p>
            Call / WhatsApp: <strong>9620969619</strong> &nbsp;|&nbsp; Email: <strong>itkingdom.support.in@gmail.com</strong> &nbsp;|&nbsp; Web: <strong>https://itkingdom.in</strong>
          </p>
          <p className="text-[10px] text-slate-400">
            Automated quotation specification generated securely from the IT Kingdom platform.
          </p>
        </div>
      </div>
    </div>
  );
};