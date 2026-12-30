import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Home as HomeIcon,
  HeartHandshake,
  Utensils,
  MessageCircleHeart,
} from 'lucide-react';
import { ProgramItem } from '../../types';
import { Modal, btnOutlineClass, btnPrimaryClass } from './UI';

const PROGRAM_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Home: HomeIcon,
  HeartHandshake,
  Utensils,
  MessageCircleHeart,
};

const PROGRAM_CHIP_STYLES = [
  'bg-[#EAD6FF] text-[#6F4D91]',
  'bg-[#C2D8B6] text-[#28422E]',
  'bg-[#B7D38A]/70 text-[#233221]',
  'bg-[#E4C0F9]/80 text-[#5B3D78]',
];

interface ProgramCardsPreviewProps {
  programs: ProgramItem[];
  columns?: '2' | '4';
}

/**
 * Compact preview cards for Program Layanan: displays logo/icon, title, and a short
 * 2-line excerpt so multiple programs fit neatly in one view; clicking opens the full text.
 */
export const ProgramCardsPreview: React.FC<ProgramCardsPreviewProps> = ({
  programs,
  columns = '4',
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const selected = selectedIdx !== null ? programs[selectedIdx] ?? null : null;

  const gridClass =
    columns === '2'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4';

  const SelectedIcon = selected ? PROGRAM_ICONS[selected.icon] || HomeIcon : HomeIcon;
  const selectedChip =
    selectedIdx !== null
      ? PROGRAM_CHIP_STYLES[selectedIdx % PROGRAM_CHIP_STYLES.length]
      : PROGRAM_CHIP_STYLES[0];

  return (
    <>
      <div className={gridClass}>
        {programs.map((program, idx) => {
          const Icon = PROGRAM_ICONS[program.icon] || HomeIcon;
          const chip = PROGRAM_CHIP_STYLES[idx % PROGRAM_CHIP_STYLES.length];
          return (
            <button
              key={program.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="sticker-card rounded-[24px] p-4 sm:p-5 text-left flex flex-col gap-3 hover:-translate-y-1 transition-all duration-300 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8D67B1]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${chip}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg sm:text-xl text-[#292A29] group-hover:text-[#8D67B1] transition-colors leading-snug line-clamp-2">
                  {program.title}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-[#5C5C5C] leading-relaxed line-clamp-2">
                {program.summary}
              </p>

              <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-bold text-[#8D67B1]">
                Lihat lengkap
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          );
        })}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedIdx(null)}
        title={selected?.title || 'Detail Program Layanan'}
        subtitle="Program Layanan • Rumah Singgah Kanker Etam"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              className={btnOutlineClass}
            >
              Tutup
            </button>
            <Link
              to="/ajukan-singgah"
              onClick={() => setSelectedIdx(null)}
              className={btnPrimaryClass}
            >
              Ajukan Singgah
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${selectedChip}`}
              >
                <SelectedIcon className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6F4D91]">
                Informasi Lengkap Layanan
              </p>
            </div>
            <p className="text-[15.5px] text-[#3E3E3E] leading-relaxed whitespace-pre-line">
              {selected.summary}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
};
