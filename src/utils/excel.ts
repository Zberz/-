import * as XLSX from 'xlsx';
import { AvitoSaleRecord } from '../types';
import { calculateRecordDetails } from './calculations';

// Headers from the python specification
export const EXCEL_HEADERS = [
  "ID", "Дата продажи", "Товар", "Поставщик", "Кол-во", 
  "Закупка за ед., ₽", "Доставка закупки, ₽", "Упаковка, ₽", 
  "Реклама, ₽", "Прочие расходы, ₽", "Себестоимость, ₽", 
  "Цена продажи за ед., ₽", "Выручка, ₽", "Комиссия Avito, %", 
  "Комиссия Avito, ₽", "Валовая прибыль, ₽", "Налог, %", 
  "Налог, ₽", "Чистая прибыль, ₽", "Рентабельность, %"
];

/**
 * Exports current records list to an Excel workbook with formulas and styling matching the python openpyxl setup.
 */
export function exportToExcel(records: AvitoSaleRecord[]) {
  const wb = XLSX.utils.book_new();
  
  // Sheet 1: Расчет прибыли
  const ws: XLSX.WorkSheet = {};
  const totalRows = records.length + 1; // plus header row
  const range = { s: { c: 0, r: 0 }, e: { c: 19, r: totalRows - 1 } };
  ws['!ref'] = XLSX.utils.encode_range(range);

  // Write headers
  EXCEL_HEADERS.forEach((h, colIdx) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIdx });
    ws[cellRef] = { v: h, t: 's' };
  });

  // Write records
  records.forEach((record, idx) => {
    const r = idx + 2; // Excel 1-based row index (Header is row 1)
    const details = calculateRecordDetails(record);

    const rowCells = [
      { v: record.id, t: 'n' as const }, // ID (A)
      { v: record.date, t: 's' as const }, // Дата продажи (B)
      { v: record.product, t: 's' as const }, // Товар (C)
      { v: record.supplier, t: 's' as const }, // Поставщик (D)
      { v: record.quantity, t: 'n' as const }, // Кол-во (E)
      { v: record.purchasePrice, t: 'n' as const, z: '#,##0.00" ₽"' }, // Закупка за ед. (F)
      { v: record.shippingCost, t: 'n' as const, z: '#,##0.00" ₽"' }, // Доставка закупки (G)
      { v: record.packagingCost, t: 'n' as const, z: '#,##0.00" ₽"' }, // Упаковка (H)
      { v: record.advertisingCost, t: 'n' as const, z: '#,##0.00" ₽"' }, // Реклама (I)
      { v: record.otherExpenses, t: 'n' as const, z: '#,##0.00" ₽"' }, // Прочие расходы (J)
      
      // Себестоимость = F2*E2+G2+H2+I2+J2 (K)
      { v: details.selfCost, t: 'n' as const, f: `F${r}*E${r}+G${r}+H${r}+I${r}+J${r}`, z: '#,##0.00" ₽"' }, 
      
      { v: record.salePrice, t: 'n' as const, z: '#,##0.00" ₽"' }, // Цена продажи за ед. (L)
      
      // Выручка = L2*E2 (M)
      { v: details.revenue, t: 'n' as const, f: `L${r}*E${r}`, z: '#,##0.00" ₽"' }, 
      
      { v: record.avitoCommissionPercent, t: 'n' as const, z: '0.00"%"' }, // Комиссия Avito, % (N)
      
      // Комиссия Avito, ₽ = M2*N2/100 (O)
      { v: details.avitoCommissionVolume, t: 'n' as const, f: `M${r}*N${r}/100`, z: '#,##0.00" ₽"' }, 
      
      // Валовая прибыль = M2-K2-O2 (P)
      { v: details.grossProfit, t: 'n' as const, f: `M${r}-K${r}-O${r}`, z: '#,##0.00" ₽"' }, 
      
      { v: record.taxPercent, t: 'n' as const, z: '0.00"%"' }, // Налог, % (Q)
      
      // Налог, ₽ = M2*Q2/100 (R)
      { v: details.taxVolume, t: 'n' as const, f: `M${r}*Q${r}/100`, z: '#,##0.00" ₽"' }, 
      
      // Чистая прибыль = P2-R2 (S)
      { v: details.netProfit, t: 'n' as const, f: `P${r}-R${r}`, z: '#,##0.00" ₽"' }, 
      
      // Рентабельность = S2/M2 (T)
      { v: details.roiPercent / 100, t: 'n' as const, f: `S${r}/M${r}`, z: '0.00%' }
    ];

    rowCells.forEach((cellData, colIdx) => {
      const cellRef = XLSX.utils.encode_cell({ r: r - 1, c: colIdx });
      ws[cellRef] = cellData;
    });
  });

  // Automatically design column widths based on maximum length
  const colWidths = EXCEL_HEADERS.map(header => ({
    wch: Math.max(header.length + 3, 12)
  }));
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, "Расчет прибыли");

  // Sheet 2: Подсказки
  const wsHints: XLSX.WorkSheet = {};
  const hints = [
    ["Параметр", "Формула расчета"],
    ["Себестоимость", "= (Закупка за ед. * Кол-во) + Доставка + Упаковка + Реклама + Прочие расходы"],
    ["Выручка", "= Количество * Цена продажи за ед."],
    ["Комиссия Avito, ₽", "= Выручка * (Комиссия Avito, % / 100)"],
    ["Валовая прибыль", "= Выручка - Себестоимость - Комиссия Avito, ₽"],
    ["Налог, ₽", "= Выручка * (Налог, % / 100)"],
    ["Чистая прибыль", "= Валовая прибыль - Налог, ₽"],
    ["Рентабельность", "= Чистая прибыль / Выручка"]
  ];

  const hintsRange = { s: { c: 0, r: 0 }, e: { c: 1, r: hints.length - 1 } };
  wsHints['!ref'] = XLSX.utils.encode_range(hintsRange);

  hints.forEach((row, r_idx) => {
    row.forEach((value, c_idx) => {
      const cellRef = XLSX.utils.encode_cell({ r: r_idx, c: c_idx });
      wsHints[cellRef] = { v: value, t: 's' };
    });
  });

  wsHints['!cols'] = [{ wch: 25 }, { wch: 70 }];
  XLSX.utils.book_append_sheet(wb, wsHints, "Подсказки");

  // Write file
  XLSX.writeFile(wb, "Avito_Resale_Calculator.xlsx");
}

/**
 * Parses uploaded Excel or CSV file into AvitoSaleRecord format.
 */
export function importFromExcel(file: File): Promise<AvitoSaleRecord[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("Не удалось прочитать файл");

        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Read as 2D array: we can skip headers or inspect them
        const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
        if (rows.length < 2) {
          throw new Error("Файл пуст или содержит только заголовки");
        }

        const parsedRecords: AvitoSaleRecord[] = [];
        
        // Find indices or assume traditional order (0 to 19):
        // 0: ID, 1: Дата, 2: Товар, 3: Поставщик, 4: Кол-во, 5: Закупка, 6: Доставка, 7: Упаковка, 8: Реклама, 9: Прочие, 11: Цена продажи, 13: Комиссия %, 16: Налог %
        // Skip first row as it contains headers
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0 || !row[2]) continue; // skip empty or missing product name

          const parsedRecord: AvitoSaleRecord = {
            id: Number(row[0]) || Date.now() + i,
            date: String(row[1] || new Date().toISOString().substring(0, 10)),
            product: String(row[2]),
            supplier: String(row[3] || "Не указан"),
            quantity: Math.max(1, Number(row[4]) || 1),
            purchasePrice: Math.max(0, Number(row[5]) || 0),
            shippingCost: Math.max(0, Number(row[6]) || 0),
            packagingCost: Math.max(0, Number(row[7]) || 0),
            advertisingCost: Math.max(0, Number(row[8]) || 0),
            otherExpenses: Math.max(0, Number(row[9]) || 0),
            salePrice: Math.max(0, Number(row[11]) || 0),
            avitoCommissionPercent: Math.max(0, Number(row[13]) || 7),
            taxPercent: Math.max(0, Number(row[16]) || 6)
          };
          
          parsedRecords.push(parsedRecord);
        }

        resolve(parsedRecords);
      } catch (err: any) {
        reject(err?.message || "Ошибка при чтении Excel файла");
      }
    };

    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.readAsBinaryString(file);
  });
}
