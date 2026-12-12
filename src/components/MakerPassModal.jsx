import React from 'react';
import { X, QrCode, ShieldCheck, MapPin, Clock, AlertCircle } from 'lucide-react';

export default function MakerPassModal({ makerPass, onClose }) {
  if (!makerPass) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl my-auto">
        <div className="px-5 py-4 bg-[#1B4332] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-[#FBBF24]" />
            <div>
              <div className="text-xs font-bold text-[#FDE68A] uppercase tracking-wider">
                MakerPass Traceability Record
              </div>
              <div className="font-bold text-sm">{makerPass.id}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="bg-white border border-[#EAE5DA] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#1B4332]">{makerPass.productTitle}</span>
              <span className="bg-[#E8F3EC] text-[#1B4332] font-bold px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> {makerPass.verificationStatus}
              </span>
            </div>
            <div className="text-[#5C6B63]">{makerPass.sellerName}</div>
            <div className="flex items-center gap-1 text-[#43524B]">
              <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
              {makerPass.origin} · {makerPass.batchSize}
            </div>
            <div className="bg-[#FAF9F5] p-2.5 rounded-lg border border-[#EAE5DA] text-[11px]">
              <strong>Material Claim:</strong> {makerPass.materialClaim}
            </div>
          </div>

          <div className="bg-white border border-[#EAE5DA] rounded-xl p-4 space-y-3">
            <div className="font-bold text-[#1B4332]">Production Journey & Evidence</div>
            <div className="space-y-2.5">
              {makerPass.events.map((ev, i) => (
                <div key={i} className="flex items-start justify-between gap-2 border-l-2 border-[#1B4332] pl-3">
                  <div>
                    <div className="font-bold text-[#1A2421]">{ev.stage}</div>
                    <div className="text-[11px] text-[#5C6B63] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {ev.date} · Uploaded by {ev.by}
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full shrink-0">
                    {ev.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-[11px] text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Transparency Note:</strong> MakerPass is a GRAMSETU digital evidence record, not automatically a GI certificate, Handloom Mark, or government authenticity certificate.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
