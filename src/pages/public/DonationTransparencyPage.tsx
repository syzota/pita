import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useData, PublicDonationEntry } from '../../context/DataContext';
import { EmptyState, Modal, StatusBadge, inputClass } from '../../components/common/UI';
import { StickerTag, WavyLine } from '../../components/common/PlayfulAccents';
import { formatDateId, formatRupiah } from '../../utils/format';

export const DonationTransparencyPage: React.FC = () => {
  const { publicDonations, publicFinancialSummary } = useData();
  const [filterType, setFilterType] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');
  const [search, setSearch] = useState('');
  const [detailItem, setDetailItem] = useState<PublicDonationEntry | null>(null);

  const { totalIncome, totalExpenses, balance } = publicFinancialSummary;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicDonations.filter((item) => {
      const matchType = filterType === 'Semua' || item.type === filterType;
      const matchQuery =
        !q ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [publicDonations, filterType, search]);

  const categoryChartData = useMemo(() => {
    const map = new Map<string, { category: string; Pemasukan: number; Pengeluaran: number }>();
    publicDonations.forEach((d) => {
      const existing = map.get(d.category) ?? {
        category: d.category,
        Pemasukan: 0,
        Pengeluaran: 0,
      };
      if (d.type === 'Pemasukan') existing.Pemasukan += d.amount;
      else existing.Pengeluaran += d.amount;
      map.set(d.category, existing);
    });
    return Array.from(map.values());
  }, [publicDonations]);

  return (
    <div>
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-pastel-sage-panel rounded-[36px] border-2 border-white shadow-[0_14px_36px_-14px_rgba(93,139,104,0.2)] p-7 sm:p-11">
            <StickerTag tone="white" tilt="right" className="mb-3">
              Transparansi Donasi
            </StickerTag>
            <h1 className="font-display text-4xl sm:text-5xl text-[#292A29] leading-tight max-w-3xl">
              Laporan ringkas pemasukan & penggunaan dana
            </h1>
            <WavyLine color="#5D8B68" className="mt-3" />
            <p className="text-base text-[#3F4D40] mt-3 leading-relaxed max-w-3xl">
              Sisa saldo dihitung otomatis dari selisih total pemasukan dikurangi total pengeluaran.
              Demi menjaga privasi, identitas pribadi donatur tidak ditampilkan kepada publik.
            </p>
          </div>

          {/* Financial Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-[26px] bg-[#EDF4E9] border-2 border-[#C2D8B6] p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#355A3E]">
                  Total Pemasukan
                </p>
                <span className="p-2 rounded-xl bg-white text-[#5D8B68]">
                  <ArrowDownLeft className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl text-[#28422E] tabular-nums">
                {formatRupiah(totalIncome)}
              </p>
            </div>

            <div className="rounded-[26px] bg-rose-50/90 border-2 border-rose-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  Total Pengeluaran
                </p>
                <span className="p-2 rounded-xl bg-white text-rose-600">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl text-rose-900 tabular-nums">
                {formatRupiah(totalExpenses)}
              </p>
            </div>

            <div className="rounded-[26px] bg-[#EAD6FF]/80 border-2 border-[#D7B6F5] p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5B3D78]">
                  Sisa Saldo
                </p>
                <span className="p-2 rounded-xl bg-white text-[#8D67B1]">
                  <Wallet className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl text-[#4C3563] tabular-nums">
                {formatRupiah(balance)}
              </p>
              <p className="text-[11px] text-[#6E5C7C] mt-1">Pemasukan − Pengeluaran</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {categoryChartData.length > 0 && (
            <div className="sticker-card rounded-[32px] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                  <h2 className="font-display text-2xl text-[#292A29]">
                    Ringkasan per Kategori
                  </h2>
                  <p className="text-xs text-[#737373] mt-0.5">
                    Perbandingan pemasukan donasi dan pengeluaran operasional berdasarkan kategori.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#5D8B68]" /> Pemasukan
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-rose-400" /> Pengeluaran
                  </span>
                </div>
              </div>

              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFECE7" vertical={false} />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 12, fill: '#5C5C5C' }}
                      axisLine={{ stroke: '#EAE8E6' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#737373' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${Math.round(Number(v) / 1000000)}jt`}
                    />
                    <Tooltip
                      formatter={(value: number) => formatRupiah(value)}
                      contentStyle={{
                        borderRadius: '14px',
                        borderColor: '#EAD6FF',
                        fontSize: '13px',
                      }}
                    />
                    <Bar dataKey="Pemasukan" fill="#5D8B68" radius={[8, 8, 0, 0]} maxBarSize={44} />
                    <Bar dataKey="Pengeluaran" fill="#FB7185" radius={[8, 8, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Simplified Preview Table (Tanggal, Keterangan, Nominal + Lihat Detail) */}
          <div className="sticker-card rounded-[32px] overflow-hidden">
            <div className="p-6 border-b border-[#EFEAF5] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-[#292A29]">
                  Pratinjau Riwayat Keuangan
                </h2>
                <p className="text-xs text-[#737373] mt-0.5">
                  Baris hijau menandakan pemasukan, baris merah lembut menandakan pengeluaran. Klik{' '}
                  <strong>Lihat Detail</strong> untuk rincian lengkap.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex rounded-full bg-[#FAF7FD] p-1 border border-[#EFEAF5]">
                  {(['Semua', 'Pemasukan', 'Pengeluaran'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFilterType(t)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        filterType === t
                          ? 'bg-[#8D67B1] text-white shadow-xs'
                          : 'text-[#5C5C5C] hover:text-[#292A29]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="relative sm:w-64">
                  <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari keterangan..."
                    className={`${inputClass} pl-9 py-2 text-xs rounded-full`}
                    aria-label="Cari transaksi"
                  />
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Wallet className="w-6 h-6" />}
                  title="Tidak ada transaksi yang cocok"
                  description="Coba ubah filter jenis transaksi atau kata kunci pencarian Anda."
                />
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#FAF7FD] border-b border-[#EFEAF5] text-xs font-bold uppercase tracking-wider text-[#737373]">
                        <th className="py-3.5 px-6">Tanggal</th>
                        <th className="py-3.5 px-6">Keterangan</th>
                        <th className="py-3.5 px-6 text-right">Nominal</th>
                        <th className="py-3.5 px-6 text-right">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAF5] text-sm">
                      {filtered.map((tx) => {
                        const isIncome = tx.type === 'Pemasukan';
                        return (
                          <tr
                            key={tx.id}
                            className={`transition-colors ${
                              isIncome
                                ? 'bg-[#EDF4E9]/70 hover:bg-[#EDF4E9]'
                                : 'bg-rose-50/75 hover:bg-rose-50'
                            }`}
                          >
                            <td className="py-4 px-6 whitespace-nowrap text-[#5C5C5C]">
                              {formatDateId(tx.date)}
                            </td>
                            <td className="py-4 px-6 text-[#292A29] font-semibold">
                              {tx.description}
                            </td>
                            <td
                              className={`py-4 px-6 text-right whitespace-nowrap font-bold tabular-nums ${
                                isIncome ? 'text-[#28422E]' : 'text-rose-700'
                              }`}
                            >
                              {isIncome ? '+ ' : '− '}
                              {formatRupiah(tx.amount)}
                            </td>
                            <td className="py-4 px-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setDetailItem(tx)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#EAE8E6] hover:border-[#8D67B1] text-xs font-bold text-[#5B3D78] cursor-pointer transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Lihat Detail
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile card view */}
                <div className="md:hidden divide-y divide-[#EFEAF5]">
                  {filtered.map((tx) => {
                    const isIncome = tx.type === 'Pemasukan';
                    return (
                      <div
                        key={tx.id}
                        className={`p-4 space-y-2.5 ${
                          isIncome ? 'bg-[#EDF4E9]/70' : 'bg-rose-50/75'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#292A29] leading-snug">
                            {tx.description}
                          </p>
                          <span
                            className={`font-bold text-sm tabular-nums shrink-0 ${
                              isIncome ? 'text-[#28422E]' : 'text-rose-700'
                            }`}
                          >
                            {isIncome ? '+ ' : '− '}
                            {formatRupiah(tx.amount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#5C5C5C]">
                          <span>{formatDateId(tx.date)}</span>
                          <button
                            type="button"
                            onClick={() => setDetailItem(tx)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EAE8E6] font-bold text-[#5B3D78]"
                          >
                            <Eye className="w-3 h-3" />
                            Lihat Detail
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Public Transaction Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Transaksi Keuangan"
        subtitle={detailItem ? formatDateId(detailItem.date) : ''}
        size="md"
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge
                label={detailItem.type}
                tone={detailItem.type === 'Pemasukan' ? 'sage' : 'rose'}
              />
              <span className="text-xs font-semibold text-[#737373]">{detailItem.category}</span>
            </div>
            <div
              className={`rounded-2xl p-4 border ${
                detailItem.type === 'Pemasukan'
                  ? 'bg-[#EDF4E9] border-[#C2D8B6]'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <p className="text-xs text-[#5C5C5C]">Nominal</p>
              <p
                className={`font-display text-3xl tabular-nums mt-0.5 ${
                  detailItem.type === 'Pemasukan' ? 'text-[#28422E]' : 'text-rose-800'
                }`}
              >
                {detailItem.type === 'Pemasukan' ? '+ ' : '− '}
                {formatRupiah(detailItem.amount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#737373]">Keterangan</p>
              <p className="font-medium text-[#292A29] mt-0.5 leading-relaxed">
                {detailItem.description}
              </p>
            </div>
            <p className="text-[11px] text-[#737373] pt-2 border-t border-[#EFEAF5]">
              Identitas pribadi donatur maupun bukti nota internal tidak ditampilkan demi privasi.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
