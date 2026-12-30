import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ImageWithFallback, btnOutlineClass, btnPrimaryClass } from '../../components/common/UI';
import { ProgramCardsPreview } from '../../components/common/ProgramCardsPreview';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';

export const ProgramsPage: React.FC = () => {
  const { db } = useData();
  const { organization } = db;

  return (
    <div>
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-sage-panel rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(93,139,104,0.2)] p-8 sm:p-12">
            <StickerTag tone="white" tilt="right" className="mb-4">
              Program & Fasilitas
            </StickerTag>
            <h1 className="font-display text-4xl sm:text-5xl text-[#292A29] leading-tight max-w-3xl">
              Ruang tinggal sederhana yang tenang, bersih, dan suportif
            </h1>
            <WavyLine color="#5D8B68" className="mt-3" />
            <p className="text-lg text-[#3F4D40] mt-4 leading-relaxed max-w-3xl">
              Seluruh program dan fasilitas Rumah Singgah Kanker Etam difokuskan untuk mendukung
              kenyamanan pasien dan keluarga pendamping dari luar kota selama masa pengobatan rawat
              jalan.
            </p>
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl text-[#292A29] mb-6">Program Layanan</h2>
          <ProgramCardsPreview programs={organization.programs} columns="2" />
        </div>
      </section>

      {/* Facilities */}
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display text-3xl text-[#292A29]">Fasilitas Rumah Singgah</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {organization.facilities.map((fac) => (
              <article key={fac.id} className="sticker-card rounded-[30px] p-5 group flex flex-col">
                <div className="aspect-[16/10] rounded-[22px] overflow-hidden bg-[#F3F1ED] mb-4">
                  <ImageWithFallback
                    src={fac.image}
                    alt={fac.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    fallbackLabel={fac.title}
                  />
                </div>
                <h3 className="font-display text-2xl text-[#292A29] mb-1.5">{fac.title}</h3>
                {fac.description?.trim() && (
                  <p className="text-[15px] text-[#5C5C5C] leading-relaxed">
                    {fac.description}
                  </p>
                )}
              </article>
            ))}
          </div>

          <div className="mt-14 text-center space-y-4">
            <p className="text-[15px] text-[#525252]">
              Ingin melihat persyaratan dan tata tertib sebelum mendaftar?
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/tentang-kami" className={btnOutlineClass}>
                Baca Syarat & Tata Tertib
              </Link>
              <Link to="/ajukan-singgah" className={btnPrimaryClass}>
                Ajukan Singgah Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
