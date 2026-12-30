export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDateId(isoDate: string): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatShortDateId(isoDate: string): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Menghitung usia otomatis (dalam tahun) dari tanggal lahir ISO (YYYY-MM-DD).
 */
export function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 && age <= 130 ? age : null;
}

export function formatAgeLabel(dob: string): string {
  const age = calculateAge(dob);
  return age === null ? '-' : `${age} tahun`;
}

/**
 * Memeriksa apakah input kota asal mengandung "samarinda" (ditolak untuk singgah luar kota).
 */
export function isRestrictedSamarinda(city: string): boolean {
  return (city || '').toLowerCase().replace(/\s+/g, '').includes('samarinda');
}

export function normalizeWhatsAppNumber(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function validateIndonesianPhone(phone: string): boolean {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

export function generateReferenceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `PITA-${y}${m}${d}-${rand}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string | undefined>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    return variables[key] ?? '-';
  });
}

export function calculateFinancialSummary(
  transactions: Array<{ type: 'Pemasukan' | 'Pengeluaran'; amount: number; approvedForPublic?: boolean }>,
  publicOnly = false
) {
  const filtered = publicOnly
    ? transactions.filter((t) => t.approvedForPublic !== false)
    : transactions;

  const totalIncome = filtered
    .filter((t) => t.type === 'Pemasukan')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalExpenses = filtered
    .filter((t) => t.type === 'Pengeluaran')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  return {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    count: filtered.length,
  };
}

/**
 * Mengonversi URL Google Maps (embed, koordinat @lat,lng, ?q=..., atau nama tempat)
 * menjadi URL iframe preview Google Maps. Untuk short-link (maps.app.goo.gl),
 * menggunakan fallbackQuery (alamat/kota) agar peta tetap tampil di iframe.
 */
export function buildGoogleMapsEmbedUrl(mapsUrl?: string, fallbackQuery?: string): string {
  let raw = (mapsUrl || '').trim();
  const fallback = (fallbackQuery || 'Samarinda, Kalimantan Timur').trim();

  if (raw.toLowerCase().includes('<iframe')) {
    const srcMatch = raw.match(/src=["']([^"']+)["']/i);
    if (srcMatch?.[1]) {
      raw = srcMatch[1].trim();
    }
  }

  if (raw) {
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.toLowerCase();
      const href = parsed.href;

      if (
        host.includes('google.') &&
        (parsed.pathname.includes('/maps/embed') || parsed.searchParams.get('output') === 'embed')
      ) {
        return href;
      }

      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (qParam) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&z=15&output=embed`;
      }

      const coordMatch = href.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (coordMatch) {
        return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=16&output=embed`;
      }

      const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/);
      if (placeMatch?.[1]) {
        const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
        return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&z=16&output=embed`;
      }
    } catch {
      // jika bukan URL valid, pakai fallbackQuery
    }
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(fallback)}&z=15&output=embed`;
}
