import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ImageWithFallback, btnPrimaryClass, btnOutlineClass } from '../../components/common/UI';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';

export const AboutPage: React.FC = () => {
  const { db } = useData();
  const { organization, settings } = db;

  return (
    <div>
      {/* Playful Page Header */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-lavender-panel rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(141,103,177,0.2)] p-8 sm:p-12">
            <StickerTag tone="lime" tilt="left" className="mb-4">
              Tentang Kami
            </StickerTag>
            <h1 className="font-display text-4xl sm:text-5xl text-[#292A29] leading-tight">
              {organization.name}
            </h1>
            <WavyLine color="#8D67B1" className="mt-3" />
            <p className="text-lg text-[#4B3F56] mt-4 leading-relaxed max-w-3xl">
              {organization.aboutIntro}
            </p>
          </div>
        </div>
      </section>

      {/* History & Photo */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-4">
              <StickerTag tone="sage" tilt="right">
                Latar Belakang & Perjalanan
              </StickerTag>
              <h2 className="font-display text-3xl text-[#292A29]">
                Berangkat dari rasa peduli dan semangat gotong royong
              </h2>
              <p className="text-[15.5px] text-[#525252] leading-relaxed whitespace-pre-line">
                {organization.history}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="sticker-card p-3 rounded-[30px]">
                <div className="aspect-[4/3] rounded-[22px] overflow-hidden bg-white">
                  <ImageWithFallback
                    src={settings.homepage.heroImage}
                    alt="Suasana Rumah Singgah Kanker Etam"
                    className="w-full h-full object-cover"
                    fallbackLabel="Rumah Singgah Kanker Etam"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Profil Founder (Pendiri) */}
      {organization.founders && organization.founders.length > 0 && (
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <StickerTag tone="lavender" tilt="left" className="mb-3">
                Profil Pendiri
              </StickerTag>
              <h2 className="font-display text-3xl sm:text-4xl text-[#292A29]">
                Sosok di balik berdirinya Rumah Singgah
              </h2>
              <WavyLine color="#8D67B1" className="mx-auto mt-3" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {organization.founders.map((founder) => (
                <article
                  key={founder.id}
                  className={`sticker-card rounded-[30px] p-6 sm:p-7 flex flex-col sm:flex-row items-center sm:items-start gap-6 ${
                    organization.founders.length === 1 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-[24px] overflow-hidden bg-[#F3E8FF] border-4 border-[#EAD6FF] shrink-0">
                    <ImageWithFallback
                      src={founder.photo}
                      alt={founder.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={founder.name}
                    />
                  </div>
                  <div className="text-center sm:text-left space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#EDF4E9] text-[#28422E] text-xs font-bold">
                      {founder.role}
                    </span>
                    <h3 className="font-display text-2xl text-[#292A29]">{founder.name}</h3>
                    <p className="text-sm text-[#5C5C5C] leading-relaxed">{founder.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Vision & Mission */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="bg-pastel-hero text-white rounded-[32px] border-2 border-white p-8 h-full shadow-[0_14px_34px_-12px_rgba(141,103,177,0.38)]">
                <StickerTag tone="lime" tilt="left" className="mb-4">
                  Visi Organisasi
                </StickerTag>
                <h2 className="font-display text-2xl sm:text-3xl leading-snug">
                  “{organization.vision}”
                </h2>
              </div>
            </div>

            <div className="lg:col-span-7 sticker-card rounded-[32px] p-8 space-y-5">
              <StickerTag tone="sage" tilt="right">
                Misi Kami
              </StickerTag>
              <h2 className="font-display text-3xl text-[#292A29]">
                Langkah nyata yang kami jaga bersama
              </h2>
              <ul className="space-y-4 pt-2">
                {organization.mission.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 pb-4 border-b border-[#EFEAF5] last:border-b-0"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#EDF4E9] text-[#28422E] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-[15.5px] text-[#3E3E3E] leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Persyaratan & Tata Tertib Bersama (Dipindahkan ke Tentang Kami) */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <StickerTag tone="lime" tilt="right" className="mb-3">
              Panduan Singgah
            </StickerTag>
            <h2 className="font-display text-3xl sm:text-4xl text-[#292A29]">
              Persyaratan & Tata Tertib Bersama
            </h2>
            <WavyLine color="#5D8B68" className="mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="sticker-card rounded-[32px] p-8">
              <StickerTag tone="sage" tilt="left" className="mb-3">
                Persyaratan
              </StickerTag>
              <h3 className="font-display text-2xl sm:text-3xl text-[#292A29] mb-5">
                Syarat Pengajuan Singgah
              </h3>
              <ul className="space-y-4">
                {organization.stayRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#5D8B68] shrink-0 mt-0.5" />
                    <span className="text-[15px] text-[#3E3E3E] leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-pastel-lavender-panel rounded-[32px] border-2 border-white p-8 shadow-sm">
              <StickerTag tone="white" tilt="right" className="mb-3">
                Tata Tertib Bersama
              </StickerTag>
              <h3 className="font-display text-2xl sm:text-3xl text-[#292A29] mb-5">
                Informasi Penting Selama Menginap
              </h3>
              <ul className="space-y-4">
                {organization.stayRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#8D67B1] shrink-0 mt-0.5" />
                    <span className="text-[15px] text-[#3E3E3E] leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Objectives & CTA */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {organization.objectives.map((obj, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3.5 rounded-[24px] bg-white border-2 border-[#EFEAF5] p-6"
              >
                <CheckCircle2 className="w-5 h-5 text-[#5D8B68] shrink-0 mt-0.5" />
                <p className="text-[15px] text-[#3E3E3E] leading-relaxed">{obj}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-pastel-sage-panel rounded-[32px] border-2 border-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl text-[#292A29]">
                Sudah membaca persyaratan & siap mengajukan singgah?
              </h3>
              <p className="text-sm text-[#3F4D40] mt-1.5">
                Anda dapat melihat fasilitas rumah singgah atau langsung mengisi formulir pendaftaran.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {settings.homepage.showPrograms && (
                <Link to="/program-fasilitas" className={btnOutlineClass}>
                  Program & Fasilitas
                </Link>
              )}
              <Link to="/ajukan-singgah" className={btnPrimaryClass}>
                Ajukan Singgah
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
