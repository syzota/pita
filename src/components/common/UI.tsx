import React, { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';

export const StatusBadge: React.FC<{
  label: string;
  tone?: 'sage' | 'purple' | 'amber' | 'rose' | 'neutral';
  className?: string;
}> = ({ label, tone = 'neutral', className = '' }) => {
  const toneClasses = {
    sage: 'bg-[#E9F2E4] text-[#355A3E] border-[#C2D8B6]',
    purple: 'bg-[#F3EAFF] text-[#5B3D78] border-[#E4C0F9]',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-800 border-rose-200',
    neutral: 'bg-[#F3F1ED] text-[#525252] border-[#E2DFDA]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${toneClasses} ${className}`}
    >
      {label}
    </span>
  );
};

export function getApplicationTone(status: string): 'sage' | 'amber' | 'rose' | 'neutral' {
  if (status === 'Diterima') return 'sage';
  if (status === 'Menunggu Verifikasi') return 'amber';
  if (status === 'Ditolak') return 'rose';
  return 'neutral';
}

export function getResidentTone(status: string): 'sage' | 'neutral' | 'purple' {
  if (status === 'Aktif') return 'sage';
  if (status === 'Dirujuk') return 'purple';
  return 'neutral';
}

export function getPriorityTone(priority: string): 'rose' | 'amber' | 'neutral' {
  if (priority === 'Mendesak') return 'rose';
  if (priority === 'Prioritas') return 'amber';
  return 'neutral';
}

export const ImageWithFallback: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement> & { fallbackLabel?: string }
> = ({ src, alt, fallbackLabel, className = '', ...props }) => {
  const [errored, setErrored] = React.useState(false);

  React.useEffect(() => {
    setErrored(false);
  }, [src]);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAD6FF]/55 via-[#FAF9F7] to-[#C2D8B6]/45 text-[#5C5C5C] p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || 'Ilustrasi PITA'}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-70"
        >
          <path
            d="M11 22.5L24 12L37 22.5"
            stroke="#8D67B1"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 35C16 27.5 19.8 23.2 24 23.2C28.2 23.2 32 27.5 32 35"
            stroke="#8D67B1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M24 21.8C24 18.8 26.2 16.8 29 16.8C29 19.6 27 21.8 24 21.8Z"
            fill="#5D8B68"
          />
        </svg>
        <span className="text-xs font-medium text-[#5C5C5C]">
          {fallbackLabel || 'Rumah Singgah Kanker Etam'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setErrored(true)}
      loading="lazy"
      {...props}
    />
  );
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'lg',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClasses = {
    md: 'max-w-md',
    lg: 'max-w-xl',
    xl: 'max-w-3xl',
    '2xl': 'max-w-5xl',
  }[size];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#292A29]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${widthClasses} bg-white rounded-[28px] border-2 border-[#EAD6FF] shadow-2xl shadow-[#8D67B1]/15 flex flex-col max-h-[90vh] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#EFEAF5] bg-[#FAF7FD]">
          <div className="min-w-0">
            <h3 className="font-serif text-xl sm:text-2xl text-[#292A29] leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm text-[#5C5C5C] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#737373] hover:text-[#292A29] hover:bg-[#EAE8E6]/60 transition-colors shrink-0"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-5">
          {children}
        </div>
        {footer && (
          <div className="modal-footer-bar px-6 py-4 border-t border-[#EAE8E6] bg-[#FAF9F7]/70 flex flex-wrap items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary' | 'sage';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  tone = 'danger',
  onConfirm,
  onCancel,
}) => {
  const btnClass = {
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    primary: 'bg-[#8D67B1] hover:bg-[#745097] text-white',
    sage: 'bg-[#5D8B68] hover:bg-[#486E51] text-white',
  }[tone];

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-lg border border-[#EAE8E6] bg-white text-sm font-medium text-[#292A29] hover:bg-[#F3F1ED] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${btnClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`p-2.5 rounded-xl shrink-0 ${
            tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-[#EAD6FF]/50 text-[#8D67B1]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#5C5C5C] leading-relaxed pt-1">{description}</p>
      </div>
    </Modal>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-[#DAD6D0] bg-[#FAF9F7]">
    <div className="w-12 h-12 rounded-2xl bg-[#EAD6FF]/45 text-[#8D67B1] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h4 className="font-serif text-xl text-[#292A29]">{title}</h4>
    <p className="text-sm text-[#737373] max-w-md mt-1.5 leading-relaxed">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const FieldLabel: React.FC<{
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
}> = ({ htmlFor, required, children }) => (
  <label
    htmlFor={htmlFor}
    className="block text-sm font-medium text-[#292A29] mb-1.5"
  >
    {children}
    {required && <span className="text-rose-600 ml-1" aria-hidden="true">*</span>}
  </label>
);

export const inputClass =
  'w-full rounded-2xl border-2 border-[#EAE6F0] bg-[#FAF9F7] px-4 py-2.5 text-sm text-[#292A29] placeholder:text-[#9A9A9A] focus:bg-white focus:border-[#8D67B1] focus:ring-4 focus:ring-[#EAD6FF]/60 focus:outline-none transition-all';

export const btnPrimaryClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#8D67B1] hover:bg-[#745097] text-white font-semibold px-6 py-2.5 text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_0_#6C4B8B] hover:shadow-[0_6px_0_#6C4B8B] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0';

export const btnLimeClass =
  'force-dark-text inline-flex items-center justify-center gap-2 rounded-full bg-[#B7D38A] hover:bg-[#A6C775] font-bold px-6 py-2.5 text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_0_#8AA85A] hover:shadow-[0_6px_0_#8AA85A] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

export const btnSageClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#5D8B68] hover:bg-[#486E51] text-white font-semibold px-6 py-2.5 text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_0_#3E6247] hover:shadow-[0_6px_0_#3E6247] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

export const btnOutlineClass =
  'btn-outline-pita inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#E4D5F0] bg-white hover:bg-[#F6F0FA] hover:border-[#8D67B1] text-[#4C3563] font-semibold px-6 py-2.5 text-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
