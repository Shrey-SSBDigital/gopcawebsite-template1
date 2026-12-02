// Pure browser-native Excel (.xlsx) and CSV (.csv) parser with zero external dependencies

function parseCSVText(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field.trim());
        field = '';
      } else if (c === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field.trim());
        if (row.some((cell) => cell !== '')) rows.push(row);
        row = [];
        field = '';
      } else if (c === '\n') {
        row.push(field.trim());
        if (row.some((cell) => cell !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += c;
      }
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  return rows;
}

async function inflateRaw(compressedBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser does not support native XLSX decompression. Please upload a .csv file or use a modern browser.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressedBytes);
  writer.close();
  const res = new Response(ds.readable);
  const buf = await res.arrayBuffer();
  return new TextDecoder('utf-8').decode(buf);
}

async function unzipEntries(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);

  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid .xlsx file (ZIP End of Central Directory not found).');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  const entries = {};
  let ptr = cdOffset;
  const decoder = new TextDecoder('utf-8');

  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressedData = bytes.subarray(dataStart, dataStart + compressedSize);

    entries[name] = { method, compressedData };
  }

  const result = {};
  for (const [name, info] of Object.entries(entries)) {
    if (name.endsWith('.xml') || name.endsWith('.rels')) {
      if (info.method === 0) {
        result[name] = decoder.decode(info.compressedData);
      } else if (info.method === 8) {
        result[name] = await inflateRaw(info.compressedData);
      }
    }
  }
  return result;
}

function colRefToIndex(ref) {
  const letters = (ref || '').replace(/[0-9]/g, '').toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

function excelSerialToISO(serial) {
  const num = Number(serial);
  if (!Number.isFinite(num) || num < 20000 || num > 70000) return String(serial);
  const utcDays = Math.floor(num - 25569);
  const date = new Date(utcDays * 86400 * 1000);
  if (isNaN(date.getTime())) return String(serial);
  return date.toISOString().slice(0, 10);
}

function parseSharedStrings(xmlText) {
  if (!xmlText) return [];
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const siNodes = Array.from(doc.getElementsByTagName('si'));
  return siNodes.map((si) => {
    const tNodes = Array.from(si.getElementsByTagName('t'));
    return tNodes.map((t) => t.textContent || '').join('');
  });
}

function parseWorksheetXml(xmlText, sharedStrings) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const rowNodes = Array.from(doc.getElementsByTagName('row'));
  const rows = [];

  for (const rowNode of rowNodes) {
    const cells = Array.from(rowNode.getElementsByTagName('c'));
    const rowArr = [];
    for (const c of cells) {
      const ref = c.getAttribute('r') || '';
      const colIdx = ref ? colRefToIndex(ref) : rowArr.length;
      const type = c.getAttribute('t') || 'n';

      let val = '';
      if (type === 's') {
        const v = c.getElementsByTagName('v')[0]?.textContent;
        val = v !== undefined ? (sharedStrings[Number(v)] ?? '') : '';
      } else if (type === 'inlineStr') {
        val = Array.from(c.getElementsByTagName('t'))
          .map((t) => t.textContent || '')
          .join('');
      } else {
        val = c.getElementsByTagName('v')[0]?.textContent ?? '';
      }

      while (rowArr.length <= colIdx) rowArr.push('');
      rowArr[colIdx] = String(val).trim();
    }
    if (rowArr.some((cell) => cell !== '')) {
      rows.push(rowArr);
    }
  }
  return rows;
}

export async function parseSpreadsheetFile(file) {
  const fileName = (file.name || '').toLowerCase();

  if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
    const text = await file.text();
    const rows = parseCSVText(text);
    return [{ name: 'Sheet1', rows }];
  }

  if (fileName.endsWith('.xlsx')) {
    const buffer = await file.arrayBuffer();
    const files = await unzipEntries(buffer);
    const sharedStrings = parseSharedStrings(files['xl/sharedStrings.xml']);

    const relsMap = {};
    const relsXml = files['xl/_rels/workbook.xml.rels'];
    if (relsXml) {
      const relsDoc = new DOMParser().parseFromString(relsXml, 'application/xml');
      for (const rel of Array.from(relsDoc.getElementsByTagName('Relationship'))) {
        const id = rel.getAttribute('Id');
        let target = rel.getAttribute('Target') || '';
        if (target.startsWith('/')) target = target.slice(1);
        else if (!target.startsWith('xl/')) target = `xl/${target}`;
        relsMap[id] = target;
      }
    }

    const sheets = [];
    const wbXml = files['xl/workbook.xml'];
    if (wbXml) {
      const wbDoc = new DOMParser().parseFromString(wbXml, 'application/xml');
      const sheetNodes = Array.from(wbDoc.getElementsByTagName('sheet'));
      for (let i = 0; i < sheetNodes.length; i++) {
        const s = sheetNodes[i];
        const name = s.getAttribute('name') || `Sheet${i + 1}`;
        const rId = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
        const target = relsMap[rId] || `xl/worksheets/sheet${i + 1}.xml`;
        const sheetXml = files[target];
        if (sheetXml) {
          sheets.push({ name, rows: parseWorksheetXml(sheetXml, sharedStrings) });
        }
      }
    }

    if (sheets.length === 0) {
      const sheetKeys = Object.keys(files).filter((k) => k.startsWith('xl/worksheets/sheet') && k.endsWith('.xml')).sort();
      for (let i = 0; i < sheetKeys.length; i++) {
        sheets.push({ name: `Sheet${i + 1}`, rows: parseWorksheetXml(files[sheetKeys[i]], sharedStrings) });
      }
    }

    return sheets;
  }

  throw new Error('Unsupported file format. Please upload an .xlsx or .csv file.');
}

function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeDistrict(distRaw, talukaRaw) {
  let d = (distRaw || '').trim().toUpperCase();
  const t = (talukaRaw || '').trim().toUpperCase();
  if (d === 'SAURASHTRA' || d === 'NORTH') d = t;
  if (!d) return 'Gujarat';
  if (d.includes('DANG')) return 'The Dangs';
  if (d.includes('GIR') || d.includes('SOMNATH')) return 'Gir Somnath';
  if (d.includes('PANCH')) return 'Panchmahal';
  if (d.includes('BANAS')) return 'Banas Kantha';
  if (d.includes('SABAR')) return 'Sabar Kantha';
  if (d.includes('CHHOTA')) return 'Chhotaudepur';
  if (d.includes('DWARKA')) return 'Devbhumi Dwarka';
  if (d.includes('KUTCH') || d.includes('KACHCHH')) return 'Kachchh';
  if (d.includes('MEHSANA') || d.includes('MAHESANA')) return 'Mahesana';
  if (d.includes('MAHISAGAR')) return 'Mahisagar';
  return toTitleCase(d);
}

function parseAddress(addrStr) {
  const s = addrStr || '';
  const vMatch = s.match(/VILLAGE\s*-\s*([^,]+)/i);
  const tMatch = s.match(/TALUKA\s*-\s*([^,]+)/i);
  const dMatch = s.match(/DIST\s*-\s*([^,]+)/i);
  return {
    village: vMatch ? toTitleCase(vMatch[1].trim()) : '',
    taluka: tMatch ? toTitleCase(tMatch[1].trim()) : '',
    district: normalizeDistrict(dMatch ? dMatch[1] : '', tMatch ? tMatch[1] : '')
  };
}

function normalizeStatus(rawStatus) {
  const s = (rawStatus || '').trim().toUpperCase();
  if (s === 'ORGANIC') return 'Certified Organic';
  if (s === 'ORG & C-2') return 'Certified Organic (ORG & C-2)';
  if (s === 'ORG & C-3') return 'Certified Organic (ORG & C-3)';
  if (s === 'ORG & C-1') return 'Certified Organic (ORG & C-1)';
  if (s === 'C-1') return 'In-Conversion (C-1)';
  if (s === 'C-2') return 'In-Conversion (C-2)';
  if (s === 'C-3') return 'In-Conversion (C-3)';
  if (s === 'C-2 & C-1' || s === 'C-1 & C-2') return 'In-Conversion (C-2 & C-1)';
  return rawStatus ? rawStatus.trim() : 'Certified Organic';
}

function formatDateCell(val) {
  if (!val) return '';
  if (/^\d{5}(\.\d+)?$/.test(String(val).trim())) {
    return excelSerialToISO(val);
  }
  return String(val).trim();
}

export function mapRowsToOperators(rows, operatorType) {
  if (!rows || rows.length < 2) return [];

  let headerIdx = 0;
  for (let i = 0; i < Math.min(rows.length, 5); i++) {
    const joined = rows[i].join(' ').toLowerCase();
    if (joined.includes('registration') || joined.includes('name of the operator') || joined.includes('operator')) {
      headerIdx = i;
      break;
    }
  }

  const headers = rows[headerIdx].map((h) => String(h || '').toLowerCase().trim());
  const findCol = (patterns, fallbackIdx) => {
    const idx = headers.findIndex((h) => patterns.some((p) => h.includes(p)));
    return idx !== -1 ? idx : fallbackIdx;
  };

  const colReg = findCol(['registration', 'reg no', 'reg.'], 1);
  const colName = findCol(['name of the operator', 'operator name', 'name'], 2);
  const colIssue = findCol(['issuance', 'valid from', 'issue'], 3);
  const colExpiry = findCol(['expiry', 'valid until', 'valid to'], 4);
  const colAddr = findCol(['address', 'district'], 5);
  const colStatus = findCol(['organic status', 'status'], 6);
  const colContactPerson = findCol(['contact person'], 7);
  const colEmail = findCol(['email'], 8);
  const colPhone = findCol(['contact no', 'mobile', 'phone'], 9);
  const colCrops = findCol(['major crops', 'crops'], 10);
  const colRemarks = findCol(['remark'], 11);

  const mapped = [];
  const prefix = operatorType === 'Grower Group (ICS)' ? 'op-ics' : 'op-ind';

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const regNo = (r[colReg] || '').trim();
    const nameRaw = (r[colName] || '').replace(/^"+|"+$/g, '').trim();
    if (!regNo && !nameRaw) continue;

    const fullAddress = (r[colAddr] || '').trim();
    const { village, taluka, district } = parseAddress(fullAddress);
    const cropsStr = (r[colCrops] || '').trim();
    const cropList = cropsStr
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0 && c !== '.')
      .map((c) => toTitleCase(c));

    mapped.push({
      id: `${prefix}-${Date.now()}-${i}`,
      registrationNumber: regNo || `ORG-${Date.now()}-${i}`,
      name: nameRaw || 'Unnamed Operator',
      operatorType,
      district: district || 'Gujarat',
      taluka: taluka || district || '',
      village: village || '',
      address: fullAddress,
      cropTypes: cropList,
      crops: cropsStr,
      totalAreaHectares: operatorType === 'Grower Group (ICS)' ? 45 : 2.5,
      ...(operatorType === 'Grower Group (ICS)' ? { farmerCount: 35 } : {}),
      status: normalizeStatus(r[colStatus]),
      validFrom: formatDateCell(r[colIssue]),
      validUntil: formatDateCell(r[colExpiry]),
      scopeCertificateNo: regNo ? regNo.replace(/^ORG-/, 'ORG/SC/') : '',
      contactPerson: (r[colContactPerson] || '').trim() || nameRaw,
      contactNumber: (r[colPhone] || '').trim(),
      email: (r[colEmail] || '').trim(),
      remarks: (r[colRemarks] || '').trim(),
      standards: 'NPOP (National Standards for Organic Production)'
    });
  }

  return mapped;
}

export function mapRowsToStatusOperators(rows, listType) {
  if (!rows || rows.length < 2) return [];

  let headerIdx = 0;
  for (let i = 0; i < Math.min(rows.length, 5); i++) {
    const joined = rows[i].join(' ').toLowerCase();
    if (joined.includes('operator') || joined.includes('registration') || joined.includes('reg') || joined.includes('name')) {
      headerIdx = i;
      break;
    }
  }

  const headers = rows[headerIdx].map((h) => String(h || '').toLowerCase().trim());
  const findCol = (patterns, fallbackIdx) => {
    const idx = headers.findIndex((h) => patterns.some((p) => h.includes(p)));
    return idx !== -1 ? idx : fallbackIdx;
  };

  const colSr = findCol(['sr'], 0);
  const colReg = findCol(['registration no', 'reg no', 'reg.'], 1);
  const colName = findCol(['operator name', 'name'], 2);
  const colDistrict = findCol(['district'], -1);
  const colType = findCol(['operator type', 'type'], -1);
  const colScope = findCol(['scope cert', 'scope'], -1);
  const colAction = findCol(['action status', 'status', 'action'], -1);
  const colActionFrom = findCol(['effective', 'action from', 'action date', 'from date'], -1);
  const colActionTo = findCol(['action to', 'to date', 'validity end'], -1);
  const colRegDate = findCol(['registration date', 'date of reg'], -1);
  const colAddr = findCol(['address', 'reason'], -1);
  const colRemarks = findCol(['remark', 'violation', 'residue'], -1);

  const mapped = [];
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const operatorName = String(r[colName] || '').replace(/^"+|"+$/g, '').trim();
    const registrationNo = String(r[colReg] || '').trim();
    if (!operatorName && !registrationNo) continue;

    mapped.push({
      srNo: Number(r[colSr]) || mapped.length + 1,
      operatorName: operatorName || 'Unnamed Operator',
      registrationNo,
      district: colDistrict !== -1 ? String(r[colDistrict] || '').trim() : '',
      operatorType: colType !== -1 ? String(r[colType] || '').trim() : '',
      scopeCertificateNo: colScope !== -1 ? String(r[colScope] || '').trim() : '',
      action: colAction !== -1 ? String(r[colAction] || '').trim() : (listType === 'suspended' ? 'Suspended' : ''),
      actionFromDate: colActionFrom !== -1 ? formatDateCell(r[colActionFrom]) : '',
      actionToDate: colActionTo !== -1 ? formatDateCell(r[colActionTo]) : '',
      dateOfRegistration: colRegDate !== -1 ? formatDateCell(r[colRegDate]) : '',
      address: colAddr !== -1 ? String(r[colAddr] || '').trim() : '',
      cbRemarks: colRemarks !== -1 ? String(r[colRemarks] || '').trim() : ''
    });
  }

  return mapped;
}

