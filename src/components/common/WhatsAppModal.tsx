import React, { useEffect, useState } from 'react';
import { ExternalLink, Copy, Check, MessageCircle } from 'lucide-react';
import { Modal, FieldLabel, inputClass, btnSageClass, btnOutlineClass } from './UI';
import { WhatsAppTemplate } from '../../types';
import { buildWhatsAppUrl, interpolateTemplate } from '../../utils/format';

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
  recipientName: string;
  recipientPhone: string;
  /** Opsional: jika modal dibuka untuk memilih antara Penyinggah atau Pendamping */
  secondaryRecipient?: {
    label: string;
    name: string;
    phone: string;
  };
  primaryLabel?: string;
  templates: WhatsAppTemplate[];
  variables: Record<string, string | undefined>;
  defaultScenario?: WhatsAppTemplate['scenario'];
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  open,
  onClose,
  recipientName,
  recipientPhone,
  secondaryRecipient,
  primaryLabel = 'Pendamping',
  templates,
  variables,
  defaultScenario,
}) => {
  const [targetType, setTargetType] = useState<'primary' | 'secondary'>('primary');
  const [selectedId, setSelectedId] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const activeName =
    targetType === 'secondary' && secondaryRecipient
      ? secondaryRecipient.name
      : recipientName;
  const activePhone =
    targetType === 'secondary' && secondaryRecipient
      ? secondaryRecipient.phone
      : recipientPhone;

  useEffect(() => {
    if (!open) return;
    setTargetType('primary');
    const match = templates.find((t) => t.scenario === defaultScenario) ?? templates[0];
    if (match) {
      setSelectedId(match.id);
      setMessage(
        interpolateTemplate(match.body, {
          ...variables,
          recipientName,
        })
      );
    }
  }, [open, defaultScenario, templates]);

  const handleTargetSwitch = (nextTarget: 'primary' | 'secondary') => {
    setTargetType(nextTarget);
    const tpl = templates.find((t) => t.id === selectedId) ?? templates[0];
    const targetName =
      nextTarget === 'secondary' && secondaryRecipient
        ? secondaryRecipient.name
        : recipientName;
    if (tpl) {
      setMessage(
        interpolateTemplate(tpl.body, {
          ...variables,
          recipientName: targetName,
        })
      );
    }
  };

  const handleSelectTemplate = (id: string) => {
    setSelectedId(id);
    const tpl = templates.find((t) => t.id === id);
    if (tpl) {
      setMessage(
        interpolateTemplate(tpl.body, {
          ...variables,
          recipientName: activeName,
        })
      );
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const waUrl = buildWhatsAppUrl(activePhone, message);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Siapkan Pesan WhatsApp"
      subtitle={`Tujuan: ${activeName} (${activePhone || 'Nomor belum tersedia'})`}
      size="lg"
      footer={
        <>
          <button type="button" onClick={handleCopy} className={btnOutlineClass}>
            {copied ? <Check className="w-4 h-4 text-[#5D8B68]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Tersalin' : 'Salin Pesan'}
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnSageClass} ${!activePhone ? 'pointer-events-none opacity-50' : ''}`}
          >
            <MessageCircle className="w-4 h-4" />
            Buka WhatsApp
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#EAD6FF]/35 border border-[#E4C0F9] px-4 py-3 text-xs text-[#4C3563] leading-relaxed">
          Pesan tidak dikirim otomatis. Anda dapat mengubah isi pesan terlebih dahulu, lalu tekan{' '}
          <strong>Buka WhatsApp</strong> untuk mengonfirmasi pengiriman.
        </div>

        {secondaryRecipient && (
          <div>
            <FieldLabel>Kirim Pesan Kepada</FieldLabel>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleTargetSwitch('primary')}
                className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-bold cursor-pointer transition-colors ${
                  targetType === 'primary'
                    ? 'bg-[#8D67B1] border-[#8D67B1] text-white'
                    : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
                }`}
              >
                {primaryLabel}: {recipientName}
              </button>
              <button
                type="button"
                onClick={() => handleTargetSwitch('secondary')}
                className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-bold cursor-pointer transition-colors ${
                  targetType === 'secondary'
                    ? 'bg-[#5D8B68] border-[#5D8B68] text-white'
                    : 'bg-[#FAF7FD] border-[#EFEAF5] text-[#525252]'
                }`}
              >
                {secondaryRecipient.label}: {secondaryRecipient.name}
              </button>
            </div>
          </div>
        )}

        <div>
          <FieldLabel htmlFor="wa-template-select">Pilih Template Pesan</FieldLabel>
          <select
            id="wa-template-select"
            value={selectedId}
            onChange={(e) => handleSelectTemplate(e.target.value)}
            className={inputClass}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="wa-message-body">Pratinjau & Edit Pesan</FieldLabel>
          <textarea
            id="wa-message-body"
            rows={9}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={`${inputClass} font-sans leading-relaxed resize-y`}
          />
        </div>
      </div>
    </Modal>
  );
};
