import ExcelJS from 'exceljs';
import { Resident, StayApplication } from '../types';
import { formatAgeLabel, formatDateId } from './format';

export const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export interface NormalizedResidentRecord {
  id: string;
  patientName: string;
  patientDob: string;
  diagnosis: string;
  originCity: string;
  patientPhone: string;
  companionName: string;
  companionPhone: string;
  arrivalDate: string;
  acceptedDate: string;
  expectedDepartureDate: string;
  actualDepartureDate?: string;
  status: 'Aktif' | 'Selesai Singgah' | 'Dirujuk';
  operationalNotes: string;
  historySummary: string;
}

export interface MonthlyResidentReport {
  year: number;
  monthIndex: number; // 0-11
  monthName: string;
  ym: string;
  records: Array<NormalizedResidentRecord & { statusInMonth: 'Aktif' | 'Riwayat' }>;
  activeCount: number;
  historyCount: number;
  acceptedInMonthCount: number;
}

export interface YearlyResidentReport {
  year: number;
  months: MonthlyResidentReport[];
  totalAcceptedYear: number;
  totalActiveYear: number;
  totalHistoryYear: number;
}

/**
 * Menggabungkan Data Penyinggah + Pengajuan yang berstatus Diterima (tanpa duplikasi)
 * sehingga alur mulai dari diterima hingga riwayat kepulangan tercatat utuh.
 */
export function buildNormalizedResidentRecords(
  residents: Resident[],
  applications: StayApplication[]
): NormalizedResidentRecord[] {
  const appById = new Map<string, StayApplication>();
  applications.forEach((a) => appById.set(a.id, a));

  const linkedAppIds = new Set<string>();
  const normalized: NormalizedResidentRecord[] = [];

  residents.forEach((r) => {
    if (r.applicationId) linkedAppIds.add(r.applicationId);
    const linkedApp = r.applicationId ? appById.get(r.applicationId) : undefined;
    const acceptedEntry = linkedApp?.statusHistory.find((h) => h.status === 'Diterima');
    const acceptedDate = (
      acceptedEntry?.date ||
      r.arrivalDate ||
      r.createdAt
    ).slice(0, 10);

    const historyLines = [...r.history]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((h) => `${h.date.slice(0, 10)} [${h.type}]: ${h.description}`);

    normalized.push({
      id: r.id,
      patientName: r.patientName,
      patientDob: r.patientDob,
      diagnosis: r.diagnosis,
      originCity: r.originCity,
      patientPhone: r.patientPhone,
      companionName: r.companionName,
      companionPhone: r.companionPhone,
      arrivalDate: r.arrivalDate || acceptedDate,
      acceptedDate,
      expectedDepartureDate: r.expectedDepartureDate,
      actualDepartureDate: r.actualDepartureDate,
      status: r.status,
      operationalNotes: r.operationalNotes,
      historySummary:
        historyLines.length > 0 ? historyLines.join('\n') : r.operationalNotes || '-',
    });
  });

  applications
    .filter((a) => a.status === 'Diterima' && !linkedAppIds.has(a.id) && !a.linkedResidentId)
    .forEach((a) => {
      const acceptedEntry = a.statusHistory.find((h) => h.status === 'Diterima');
      const acceptedDate = (acceptedEntry?.date || a.requestedArrivalDate || a.submittedAt).slice(
        0,
        10
      );
      normalized.push({
        id: a.id,
        patientName: a.patientName,
        patientDob: a.patientDob,
        diagnosis: a.diagnosis,
        originCity: a.originCity,
        patientPhone: a.patientPhone,
        companionName: a.companionName,
        companionPhone: a.companionPhone,
        arrivalDate: a.requestedArrivalDate || acceptedDate,
        acceptedDate,
        expectedDepartureDate: a.requestedArrivalDate,
        status: 'Aktif',
        operationalNotes: a.adminNotes || a.additionalInfo || '',
        historySummary: `${acceptedDate} [Diterima]: Pengajuan disetujui admin.`,
      });
    });

  return normalized.sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate));
}

function getMonthBounds(year: number, monthIndex: number) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return {
    ym: `${year}-${mm}`,
    monthStart: `${year}-${mm}-01`,
    monthEnd: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function getMonthlyResidentReport(
  records: NormalizedResidentRecord[],
  year: number,
  monthIndex: number
): MonthlyResidentReport {
  const { ym, monthStart, monthEnd } = getMonthBounds(year, monthIndex);

  const inMonth = records.filter((r) => {
    const startDate = r.arrivalDate || r.acceptedDate;
    if (!startDate || startDate > monthEnd) return false;
    if (r.actualDepartureDate && r.actualDepartureDate < monthStart) return false;
    if (r.status !== 'Aktif' && !r.actualDepartureDate && !startDate.startsWith(ym)) {
      return false;
    }
    return true;
  });

  const rows = inMonth.map((r) => {
    const departedByMonthEnd =
      r.status !== 'Aktif' &&
      (!r.actualDepartureDate || r.actualDepartureDate <= monthEnd);
    const statusInMonth: 'Aktif' | 'Riwayat' = departedByMonthEnd ? 'Riwayat' : 'Aktif';
    return { ...r, statusInMonth };
  });

  const activeCount = rows.filter((r) => r.statusInMonth === 'Aktif').length;
  const historyCount = rows.filter((r) => r.statusInMonth === 'Riwayat').length;
  const acceptedInMonthCount = records.filter(
    (r) => r.acceptedDate.startsWith(ym) || r.arrivalDate.startsWith(ym)
  ).length;

  return {
    year,
    monthIndex,
    monthName: INDONESIAN_MONTHS[monthIndex],
    ym,
    records: rows,
    activeCount,
    historyCount,
    acceptedInMonthCount,
  };
}

export function getYearlyResidentReport(
  records: NormalizedResidentRecord[],
  year: number
): YearlyResidentReport {
  const months = Array.from({ length: 12 }, (_, idx) =>
    getMonthlyResidentReport(records, year, idx)
  );
  const yearPrefix = `${year}-`;
  const acceptedThisYear = records.filter(
    (r) => r.acceptedDate.startsWith(yearPrefix) || r.arrivalDate.startsWith(yearPrefix)
  );

  return {
    year,
    months,
    totalAcceptedYear: acceptedThisYear.length,
    totalActiveYear: acceptedThisYear.filter((r) => r.status === 'Aktif').length,
    totalHistoryYear: acceptedThisYear.filter((r) => r.status !== 'Aktif').length,
  };
}

export function getAvailableReportYears(
  residents: Resident[],
  applications: StayApplication[]
): number[] {
  const years = new Set<number>([new Date().getFullYear()]);
  residents.forEach((r) => {
    const y = Number((r.arrivalDate || r.createdAt || '').slice(0, 4));
    if (y >= 2000) years.add(y);
  });
  applications
    .filter((a) => a.status === 'Diterima')
    .forEach((a) => {
      const y = Number((a.requestedArrivalDate || a.submittedAt || '').slice(0, 4));
      if (y >= 2000) years.add(y);
    });
  return Array.from(years).sort((a, b) => b - a);
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFEAE8E6' } },
  bottom: { style: 'thin', color: { argb: 'FFEAE8E6' } },
  left: { style: 'thin', color: { argb: 'FFEAE8E6' } },
  right: { style: 'thin', color: { argb: 'FFEAE8E6' } },
};

function populateMonthlySheet(
  wb: ExcelJS.Workbook,
  sheetName: string,
  report: MonthlyResidentReport,
  yearlySummary?: YearlyResidentReport
) {
  const ws = wb.addWorksheet(sheetName, {
    pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1 },
  });

  ws.columns = [
    { width: 6 },  // A: No
    { width: 24 }, // B: Nama
    { width: 12 }, // C: Usia
    { width: 26 }, // D: Penyakit
    { width: 18 }, // E: Asal Daerah
    { width: 18 }, // F: WA Penyinggah
    { width: 22 }, // G: Nama Pendamping
    { width: 18 }, // H: WA Pendamping
    { width: 18 }, // I: Tgl Masuk
    { width: 18 }, // J: Tgl Pulang
    { width: 16 }, // K: Status
    { width: 44 }, // L: Riwayat & Catatan
  ];

  // Title Row
  ws.mergeCells('A1:L1');
  const titleCell = ws.getCell('A1');
  titleCell.value = `PITA — Rumah Singgah Kanker Etam | Data Penyinggah Bulan ${report.monthName} ${report.year}`;
  titleCell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8D67B1' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 28;

  // Subtitle Row
  ws.mergeCells('A2:L2');
  const subCell = ws.getCell('A2');
  subCell.value = `Cakupan data mulai dari diterima hingga riwayat • Diekspor ${formatDateId(new Date().toISOString())}`;
  subCell.font = { name: 'Calibri', size: 9.5, italic: true, color: { argb: 'FF5B3D78' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF6F0FA' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 20;

  // Ringkasan Bulanan Strip (Row 4-5)
  ws.getRow(3).height = 8;
  const summaryBlocks = [
    { merge: 'A4:C4', valMerge: 'A5:C5', label: 'Penyinggah Aktif', value: report.activeCount, bg: 'FFEDF4E9', fg: 'FF28422E' },
    { merge: 'D4:F4', valMerge: 'D5:F5', label: 'Riwayat (Selesai / Dirujuk)', value: report.historyCount, bg: 'FFEAD6FF', fg: 'FF4C3563' },
    { merge: 'G4:I4', valMerge: 'G5:I5', label: 'Diterima Bulan Ini', value: report.acceptedInMonthCount, bg: 'FFB7D38A', fg: 'FF233221' },
    { merge: 'J4:L4', valMerge: 'J5:L5', label: 'Total Tercatat Bulan Ini', value: report.records.length, bg: 'FFF3F1ED', fg: 'FF292A29' },
  ];

  ws.getRow(4).height = 18;
  ws.getRow(5).height = 24;
  summaryBlocks.forEach((b) => {
    ws.mergeCells(b.merge);
    ws.mergeCells(b.valMerge);
    const labelCell = ws.getCell(b.merge.split(':')[0]);
    labelCell.value = b.label;
    labelCell.font = { name: 'Calibri', size: 9.5, bold: true, color: { argb: b.fg } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: b.bg } };
    labelCell.alignment = { vertical: 'middle', horizontal: 'center' };
    labelCell.border = THIN_BORDER;

    const valCell = ws.getCell(b.valMerge.split(':')[0]);
    valCell.value = b.value;
    valCell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: b.fg } };
    valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: b.bg } };
    valCell.alignment = { vertical: 'middle', horizontal: 'center' };
    valCell.border = THIN_BORDER;
  });

  ws.getRow(6).height = 8;

  // Table Headers (Row 7)
  const headers = [
    'No',
    'Nama Penyinggah',
    'Usia',
    'Penyakit / Diagnosis',
    'Asal Daerah',
    'Kontak WA Penyinggah',
    'Nama Pendamping',
    'Kontak WA Pendamping',
    'Tgl Diterima / Masuk',
    'Tgl Pulang',
    'Status',
    'Riwayat & Catatan Kronologis',
  ];
  const headerRow = ws.getRow(7);
  headerRow.height = 24;
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF5D8B68' } };
    cell.alignment = { vertical: 'middle', horizontal: i === 0 ? 'center' : 'left', wrapText: true };
    cell.border = THIN_BORDER;
  });

  let currentRowIdx = 8;

  if (report.records.length === 0) {
    ws.mergeCells(`A${currentRowIdx}:L${currentRowIdx}`);
    const emptyCell = ws.getCell(`A${currentRowIdx}`);
    emptyCell.value = `Tidak ada data penyinggah aktif maupun riwayat pada bulan ${report.monthName} ${report.year}.`;
    emptyCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF737373' } };
    emptyCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF9F7' } };
    emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
    emptyCell.border = THIN_BORDER;
    ws.getRow(currentRowIdx).height = 26;
    currentRowIdx++;
  } else {
    report.records.forEach((r, idx) => {
      const row = ws.getRow(currentRowIdx);
      const values = [
        idx + 1,
        r.patientName,
        formatAgeLabel(r.patientDob),
        r.diagnosis || '-',
        r.originCity || '-',
        r.patientPhone || '-',
        r.companionName || '-',
        r.companionPhone || '-',
        formatDateId(r.arrivalDate),
        r.actualDepartureDate
          ? formatDateId(r.actualDepartureDate)
          : r.expectedDepartureDate
          ? `Est. ${formatDateId(r.expectedDepartureDate)}`
          : '-',
        r.status === 'Aktif' && r.statusInMonth === 'Aktif' ? 'Aktif' : r.status,
        r.historySummary,
      ];

      const rowBg = idx % 2 === 1 ? 'FFFAF7FD' : 'FFFFFFFF';
      values.forEach((val, colIdx) => {
        const cell = row.getCell(colIdx + 1);
        cell.value = val;
        cell.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF292A29' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
        cell.alignment = {
          vertical: 'top',
          horizontal: colIdx === 0 ? 'center' : 'left',
          wrapText: true,
        };
        cell.border = THIN_BORDER;
      });
      const lineCount = Math.max(1, r.historySummary.split('\n').length);
      row.height = Math.max(22, lineCount * 14 + 6);
      currentRowIdx++;
    });
  }

  // Ringkasan Akhir Tahun pada sheet terakhir (Desember)
  if (yearlySummary) {
    currentRowIdx += 1;
    ws.mergeCells(`A${currentRowIdx}:L${currentRowIdx}`);
    const yearHeader = ws.getCell(`A${currentRowIdx}`);
    yearHeader.value = `RINGKASAN AKHIR TAHUN ${yearlySummary.year}`;
    yearHeader.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    yearHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8D67B1' } };
    yearHeader.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(currentRowIdx).height = 24;
    currentRowIdx++;

    const yearRows: Array<[string, number]> = [
      [`Total Penyinggah yang Sudah Diterima Sepanjang Tahun ${yearlySummary.year}`, yearlySummary.totalAcceptedYear],
      ['Masih Aktif di Akhir Tahun', yearlySummary.totalActiveYear],
      ['Sudah Selesai / Dirujuk (Riwayat)', yearlySummary.totalHistoryYear],
    ];

    yearRows.forEach(([label, count], idx) => {
      ws.mergeCells(`A${currentRowIdx}:I${currentRowIdx}`);
      ws.mergeCells(`J${currentRowIdx}:L${currentRowIdx}`);
      const lblCell = ws.getCell(`A${currentRowIdx}`);
      lblCell.value = label;
      lblCell.font = { name: 'Calibri', size: 10, bold: idx === 0, color: { argb: 'FF292A29' } };
      lblCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === 0 ? 'FFEAD6FF' : 'FFFAF7FD' },
      };
      lblCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      lblCell.border = THIN_BORDER;

      const cntCell = ws.getCell(`J${currentRowIdx}`);
      cntCell.value = `${count} orang`;
      cntCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF4C3563' } };
      cntCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === 0 ? 'FFEAD6FF' : 'FFFAF7FD' },
      };
      cntCell.alignment = { vertical: 'middle', horizontal: 'center' };
      cntCell.border = THIN_BORDER;
      ws.getRow(currentRowIdx).height = 21;
      currentRowIdx++;
    });
  }
}

function triggerExcelDownload(buffer: ArrayBuffer, fileName: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportResidentsExcel(
  residents: Resident[],
  applications: StayApplication[],
  options: { mode: 'month'; year: number; monthIndex: number } | { mode: 'year'; year: number }
): Promise<{ fileName: string; sheets: number; totalAccepted: number }> {
  const records = buildNormalizedResidentRecords(residents, applications);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'PITA — Rumah Singgah Kanker Etam';
  wb.created = new Date();

  if (options.mode === 'month') {
    const report = getMonthlyResidentReport(records, options.year, options.monthIndex);
    populateMonthlySheet(wb, `${report.monthName} ${report.year}`, report);
    const buffer = await wb.xlsx.writeBuffer();
    const fileName = `Data-Penyinggah-PITA-${report.monthName}-${options.year}.xlsx`;
    triggerExcelDownload(buffer, fileName);
    return { fileName, sheets: 1, totalAccepted: report.acceptedInMonthCount };
  }

  const yearly = getYearlyResidentReport(records, options.year);
  yearly.months.forEach((monthReport, idx) => {
    populateMonthlySheet(
      wb,
      monthReport.monthName,
      monthReport,
      idx === 11 ? yearly : undefined
    );
  });

  const buffer = await wb.xlsx.writeBuffer();
  const fileName = `Laporan-Tahunan-Penyinggah-PITA-${options.year}.xlsx`;
  triggerExcelDownload(buffer, fileName);
  return { fileName, sheets: 12, totalAccepted: yearly.totalAcceptedYear };
}
