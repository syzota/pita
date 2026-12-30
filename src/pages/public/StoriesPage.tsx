import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, HeartHandshake, Info, ShieldCheck } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { EmptyState, ImageWithFallback, btnOutlineClass } from '../../components/common/UI';
import { formatDateId } from '../../utils/format';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';

export const StoriesListPage: React.FC = () => {
  const { publicStories } = useData();

  return (
    <div>
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-pastel-lavender-panel rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(141,103,177,0.2)] p-7 sm:p-11">
            <StickerTag tone="white" tilt="left" className="mb-3">
              Kisah Survivor & Keluarga
            </StickerTag>
            <h1 className="font-display text-4xl sm:text-5xl text-[#292A29] leading-tight max-w-3xl">
              Ruang cerita tentang kekuatan, kesabaran, dan harapan
            </h1>
            <WavyLine color="#8D67B1" className="mt-3" />
            <p className="text-base text-[#524361] mt-4 leading-relaxed max-w-3xl">
              Setiap kisah yang ditayangkan di halaman ini telah melalui proses persetujuan privasi
              oleh pengelola sebelum dipublikasikan kepada masyarakat.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {publicStories.length === 0 ? (
            <EmptyState
              icon={<HeartHandshake className="w-6 h-6" />}
              title="Belum ada kisah yang dipublikasikan"
              description="Kisah yang telah mendapatkan persetujuan publikasi akan tampil di halaman ini."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {publicStories.map((story) => (
                <article key={story.id} className="group flex flex-col">
                  <Link
                    to={`/kisah-survivor/${story.slug}`}
                    className="block aspect-[4/5] rounded-3xl overflow-hidden bg-white border border-[#EAE8E6] mb-5"
                  >
                    <ImageWithFallback
                      src={story.photo}
                      alt={story.displayName}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                      fallbackLabel={story.displayName}
                    />
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-[#5D8B68] font-medium mb-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Telah Disetujui Publikasi</span>
                  </div>
                  <p className="font-serif text-xl text-[#292A29] leading-relaxed mb-3 flex-1">
                    {story.excerpt}
                  </p>
                  <div className="pt-4 border-t border-[#E4E1DC] flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#292A29]">{story.displayName}</p>
                      <p className="text-xs text-[#737373]">{story.subtitle}</p>
                    </div>
                    <Link
                      to={`/kisah-survivor/${story.slug}`}
                      className="editorial-link text-sm font-semibold text-[#8D67B1] shrink-0"
                    >
                      Baca
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export const StoryDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { publicStories } = useData();
  const story = publicStories.find((s) => s.slug === slug);

  if (!story) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          icon={<HeartHandshake className="w-6 h-6" />}
          title="Kisah tidak ditemukan"
          description="Cerita ini mungkin belum disetujui untuk publikasi atau sudah diarsipkan."
          action={
            <Link to="/kisah-survivor" className={btnOutlineClass}>
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Kisah Survivor
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <article className="bg-[#FAF9F7] py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/kisah-survivor"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5C5C5C] hover:text-[#8D67B1] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Kisah Survivor
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-10">
          <div className="md:col-span-5">
            <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-white border border-[#EAE8E6]">
              <ImageWithFallback
                src={story.photo}
                alt={story.displayName}
                className="w-full h-full object-cover object-top"
                fallbackLabel={story.displayName}
              />
            </div>
          </div>
          <div className="md:col-span-7 space-y-4">
            <h1 className="font-serif text-3xl sm:text-4xl text-[#292A29] leading-tight">
              {story.displayName}
            </h1>
            <p className="text-sm text-[#737373]">
              {story.subtitle} • {formatDateId(story.publishedAt)}
            </p>
            <blockquote className="font-serif text-2xl text-[#4C3563] leading-relaxed pt-2 border-l-2 border-[#8D67B1] pl-5">
              {story.excerpt}
            </blockquote>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE8E6] p-7 sm:p-10 space-y-5">
          {story.fullStory.split('\n\n').map((para, i) => (
            <p key={i} className="text-[16.5px] text-[#3A3A3A] leading-[1.85]">
              {para}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
};
