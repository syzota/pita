import React, { useState } from 'react';
import {
  MessageCircle,
  Save,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { FieldLabel, btnPrimaryClass, btnSageClass, inputClass } from '../../components/common/UI';
import { buildWhatsAppUrl, interpolateTemplate } from '../../utils/format';
import { WhatsAppTemplate } from '../../types';

const SAMPLE_VARS = {
  recipientName: 'Bapak Agus',
  patientName: 'Ibu Siti',
  referenceNumber: 'PITA-20261228-1001',
  arrivalDate: '30 Desember 2026',
  departureDate: '4 Januari 2027',
  note: 'Mohon konfirmasi perkiraan jam tiba.',
  address: 'Jl. Kemanusiaan No. 18, Samarinda',
};

export const WhatsAppTemplatesPage: React.FC = () => {
  const { db, saveWhatsAppTemplate } = useData();
  const { showToast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(
    db.whatsappTemplates[0]?.id || null
  );
  const [draftName, setDraftName] = useState(db.whatsappTemplates[0]?.name || '');
  const [draftBody, setDraftBody] = useState(db.whatsappTemplates[0]?.body || '');

  const handleToggleTemplate = (tpl: WhatsAppTemplate) => {
    if (expandedId === tpl.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(tpl.id);
    setDraftName(tpl.name);
    setDraftBody(tpl.body);
  };

  const handleSave = (tpl: WhatsAppTemplate) => {
    saveWhatsAppTemplate({
      ...tpl,
      name: draftName,
      body: draftBody,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    showToast('Template WhatsApp disimpan', 'success', tpl.name);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="rounded-2xl bg-[#F1F6EE] border border-[#CFE0C5] p-5 text-xs text-[#355A3E] leading-relaxed">
        <strong>Integrasi Semi-Otomatis (wa.me):</strong> Klik salah satu template di bawah untuk
        langsung membuka kolom perubahan dan pratinjau pesan tepat di bawah item yang dipilih.
        Pesan selalu dibuka di WhatsApp agar pengurus dapat mengonfirmasi pengiriman secara manual.
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#737373] px-1">
          Daftar Template ({db.whatsappTemplates.length})
        </p>

        {db.whatsappTemplates.map((tpl, index) => {
          const isOpen = expandedId === tpl.id;
          const previewText = interpolateTemplate(isOpen ? draftBody : tpl.body, SAMPLE_VARS);
          const testWaUrl = buildWhatsAppUrl(db.settings.contact.whatsappNumber, previewText);

          return (
            <div
              key={tpl.id}
              className={`sticker-card rounded-2xl border overflow-hidden transition-colors ${
                isOpen
                  ? 'border-[#8D67B1] shadow-md shadow-[#8D67B1]/12'
                  : 'border-[#EAE8E6] hover:border-[#C5B3D6]'
              }`}
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => handleToggleTemplate(tpl)}
                aria-expanded={isOpen}
                className={`wa-acc-header w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                  isOpen
                    ? 'wa-acc-open bg-[#F6F0FA]/80 border-b border-[#E9DCF2]'
                    : 'hover:bg-[#FAF9F7]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                      isOpen
                        ? 'bg-[#8D67B1] text-white'
                        : 'bg-[#F3F1ED] text-[#5C5C5C]'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-[15px] font-semibold text-[#292A29] leading-snug">
                      {tpl.name}
                    </p>
                    <p className="text-[11px] text-[#737373] mt-0.5">
                      Diperbarui {tpl.updatedAt}
                      {isOpen ? ' • Sedang diedit' : ' • Klik untuk mengubah template'}
                    </p>
                  </div>
                </div>
                <span
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isOpen ? 'bg-white text-[#745097]' : 'text-[#737373]'
                  }`}
                >
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {/* Inline Editor & Preview directly underneath the selected item */}
              {isOpen && (
                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white">
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <FieldLabel htmlFor={`tpl-name-${tpl.id}`}>Nama Template</FieldLabel>
                      <input
                        id={`tpl-name-${tpl.id}`}
                        className={inputClass}
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor={`tpl-body-${tpl.id}`}>Isi Pesan Template</FieldLabel>
                      <textarea
                        id={`tpl-body-${tpl.id}`}
                        rows={9}
                        className={`${inputClass} leading-relaxed`}
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                      />
                      <p className="text-[11px] text-[#737373] mt-2 leading-relaxed">
                        Variabel otomatis:{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{recipientName}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{patientName}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{referenceNumber}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{arrivalDate}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{departureDate}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{note}}'}</code>{' '}
                        <code className="bg-[#FAF9F7] px-1.5 py-0.5 rounded">{'{{address}}'}</code>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSave(tpl)}
                        className={btnPrimaryClass}
                      >
                        <Save className="w-4 h-4" />
                        Simpan Template
                      </button>
                      <a
                        href={testWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={btnSageClass}
                      >
                        <MessageCircle className="w-4 h-4" />
                        Uji di WhatsApp
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                      </a>
                    </div>
                  </div>

                  {/* Side-by-side preview on desktop, stacked below form on mobile */}
                  <div className="lg:col-span-5">
                    <div className="bg-[#E9F2E4] rounded-2xl border border-[#CFE0C5] p-5 h-full">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#355A3E] mb-3">
                        Pratinjau Pesan (Data Contoh)
                      </p>
                      <div className="bg-white rounded-2xl rounded-tl-sm p-4 shadow-sm text-[13px] text-[#292A29] whitespace-pre-wrap leading-relaxed">
                        {previewText}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
