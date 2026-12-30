import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardList,
  Clock,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Newspaper,
  PackageOpen,
  FileEdit,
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
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, btnLimeClass, getApplicationTone } from '../../components/common/UI';
import { SparkleStar } from '../../components/common/PlayfulAccents';
import { calculateFinancialSummary, formatDateId, formatRupiah } from '../../utils/format';

export const AdminDashboardPage: React.FC = () => {
  const { db } = useData();
  const { currentUser } = useAuth();

  const activeResidents = db.residents.filter((r) => r.status === 'Aktif').length;
  const totalApplications = db.applications.length;
  const pendingApplications = db.applications.filter(
    (a) => a.status === 'Menunggu Verifikasi'
  ).length;
  const financial = calculateFinancialSummary(db.donations, false);

  const chartData = [
    { name: 'Pemasukan', nominal: financial.totalIncome },
    { name: 'Pengeluaran', nominal: financial.totalExpenses },
    { name: 'Sisa Saldo', nominal: Math.max(0, financial.balance) },
  ];

  const recentApps = [...db.applications]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 4);

  const recentTx = [...db.donations]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const recentNews = [...db.news]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Greeting Hero Card */}
      <div className="relative bg-pastel-hero rounded-[32px] p-6 sm:p-8 text-white overflow-hidden shadow-[0_14px_32px_-12px_rgba(141,103,177,0.42)] border-2 border-white">
        <div
          className="pointer-events-none absolute -top-16 -right-12 w-52 h-52 rounded-full bg-[#E4C0F9]/30"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 right-24 w-44 h-44 rounded-full bg-[#B7D38A]/25"
          aria-hidden="true"
        />
        <SparkleStar
          color="#B7D38A"
          size={22}
          className="hidden sm:block absolute top-6 right-10"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/18 text-[11px] font-bold uppercase tracking-wider">
              Panel Pengelola PITA
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-white leading-tight">
              Halo, {currentUser?.name.split(' ')[0]}{' '}
              <span className="animate-wave-hand" role="img" aria-label="lambaian tangan">
                👋
              </span>
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Ada {pendingApplications} pengajuan menunggu verifikasi dan {activeResidents}{' '}
              penyinggah aktif saat ini.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/admin/pengajuan" className={btnLimeClass}>
              <ClipboardList className="w-4 h-4" />
              Tinjau Pengajuan
            </Link>
            <Link
              to="/admin/berita"
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F6F0FA] text-[#5B3D78] font-bold text-sm px-5 py-2.5 shadow-[0_4px_0_#D7C2EC] transition-all hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              Tulis Berita
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="sticker-card rounded-[26px] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-[#EDF4E9] text-[#5D8B68] flex items-center justify-center shrink-0">
            <Users className="w-7 h-7" />
          </span>
          <div>
            <p className="font-display text-3xl text-[#292A29] tabular-nums leading-none">
              {activeResidents}
            </p>
            <p className="text-xs font-semibold text-[#5C5C5C] mt-1">Penyinggah Aktif</p>
            <p className="text-[11px] text-[#8A8A8A]">Sedang dalam masa singgah</p>
          </div>
        </div>

        <div className="sticker-card rounded-[26px] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-[#EAD6FF] text-[#745097] flex items-center justify-center shrink-0">
            <ClipboardList className="w-7 h-7" />
          </span>
          <div>
            <p className="font-display text-3xl text-[#292A29] tabular-nums leading-none">
              {totalApplications}
            </p>
            <p className="text-xs font-semibold text-[#5C5C5C] mt-1">Total Pengajuan</p>
            <p className="text-[11px] text-[#8A8A8A]">Semua status & riwayat</p>
          </div>
        </div>

        <div className="sticker-card rounded-[26px] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-[#B7D38A]/70 text-[#233221] flex items-center justify-center shrink-0">
            <Clock className="w-7 h-7" />
          </span>
          <div>
            <p className="font-display text-3xl text-[#292A29] tabular-nums leading-none">
              {pendingApplications}
            </p>
            <p className="text-xs font-semibold text-[#5C5C5C] mt-1">Menunggu Verifikasi</p>
            <Link
              to="/admin/pengajuan"
              className="text-[11px] font-bold text-[#8D67B1] hover:underline inline-flex items-center gap-1"
            >
              Proses sekarang <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="sticker-card rounded-[26px] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-[#C2D8B6] text-[#28422E] flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-7 h-7" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-2xl text-[#28422E] tabular-nums leading-tight truncate">
              {formatRupiah(financial.totalIncome)}
            </p>
            <p className="text-xs font-semibold text-[#5C5C5C] mt-0.5">Total Pemasukan</p>
          </div>
        </div>

        <div className="sticker-card rounded-[26px] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-7 h-7" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-2xl text-rose-800 tabular-nums leading-tight truncate">
              {formatRupiah(financial.totalExpenses)}
            </p>
            <p className="text-xs font-semibold text-[#5C5C5C] mt-0.5">Total Pengeluaran</p>
          </div>
        </div>

        <div className="rounded-[26px] bg-[#EAD6FF]/80 border-2 border-white shadow-[0_8px_24px_-8px_rgba(141,103,177,0.2)] p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
          <span className="w-14 h-14 rounded-2xl bg-white text-[#8D67B1] flex items-center justify-center shrink-0 shadow-xs">
            <Wallet className="w-7 h-7" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-2xl text-[#4C3563] tabular-nums leading-tight truncate">
              {formatRupiah(financial.balance)}
            </p>
            <p className="text-xs font-bold text-[#5B3D78] mt-0.5">Sisa Saldo Otomatis</p>
          </div>
        </div>
      </div>

      {/* Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 sticker-card rounded-[28px] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFEAF5] bg-[#FAF7FD] flex items-center justify-between">
            <h3 className="font-display text-xl text-[#292A29]">Pengajuan Singgah Terbaru</h3>
            <Link
              to="/admin/pengajuan"
              className="text-xs font-bold text-[#8D67B1] hover:underline"
            >
              Kelola semua
            </Link>
          </div>
          <div className="divide-y divide-[#F3EFF8]">
            {recentApps.map((app) => (
              <div
                key={app.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF7FD]/70"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#292A29] truncate">{app.patientName}</p>
                  <p className="text-xs text-[#737373] truncate">
                    {app.originCity} • Tiba {formatDateId(app.requestedArrivalDate)}
                  </p>
                </div>
                <StatusBadge label={app.status} tone={getApplicationTone(app.status)} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 sticker-card rounded-[28px] p-6">
          <h3 className="font-display text-xl text-[#292A29] mb-1">Arus Kas Singkat</h3>
          <p className="text-xs text-[#737373] mb-4">Perbandingan pemasukan, pengeluaran, dan sisa saldo</p>
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF5" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5C5C5C' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#737373' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000000)}jt`}
                />
                <Tooltip
                  formatter={(val: number) => formatRupiah(val)}
                  contentStyle={{ borderRadius: '14px', borderColor: '#EAD6FF', fontSize: '12px' }}
                />
                <Bar dataKey="nominal" fill="#8D67B1" radius={[10, 10, 0, 0]} maxBarSize={52} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 sticker-card rounded-[28px] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFEAF5] bg-[#EDF4E9]/70 flex items-center justify-between">
            <h3 className="font-display text-xl text-[#292A29]">Transaksi Keuangan Terbaru</h3>
            <Link
              to="/admin/donasi"
              className="text-xs font-bold text-[#5D8B68] hover:underline"
            >
              Lihat buku kas
            </Link>
          </div>
          <div className="divide-y divide-[#F3EFF8]">
            {recentTx.map((tx) => (
              <div
                key={tx.id}
                className={`px-6 py-3.5 flex items-center justify-between gap-3 ${
                  tx.type === 'Pemasukan' ? 'bg-[#EDF4E9]/45' : 'bg-rose-50/45'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#292A29] truncate">{tx.description}</p>
                  <p className="text-xs text-[#737373]">{formatDateId(tx.date)}</p>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums whitespace-nowrap ${
                    tx.type === 'Pemasukan' ? 'text-[#28422E]' : 'text-rose-700'
                  }`}
                >
                  {tx.type === 'Pemasukan' ? '+' : '−'} {formatRupiah(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 sticker-card rounded-[28px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl text-[#292A29]">Pembaruan Konten</h3>
            <span className="p-2 rounded-xl bg-[#EAD6FF]/60 text-[#745097]">
              <Newspaper className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-3">
            {recentNews.map((n) => (
              <div key={n.id} className="pb-3 border-b border-[#F3EFF8] last:border-b-0 last:pb-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[11px] font-bold text-[#5D8B68]">{n.category}</span>
                  {n.featured && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B7D38A]/70 text-[#233221] font-bold">
                      Beranda
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#292A29] line-clamp-1">{n.title}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <Link
              to="/admin/kebutuhan"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-full bg-[#EDF4E9] text-[#28422E] hover:bg-[#DCEBD4] transition-colors"
            >
              <PackageOpen className="w-3.5 h-3.5" />
              Kebutuhan ({db.needs.filter((n) => !n.fulfilled).length})
            </Link>
            <Link
              to="/admin/konten"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-full bg-[#EAD6FF]/75 text-[#5B3D78] hover:bg-[#E4C0F9] transition-colors"
            >
              <FileEdit className="w-3.5 h-3.5" />
              Edit Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
