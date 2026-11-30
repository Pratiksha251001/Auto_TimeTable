export type AcademicYearKey = 'ALL' | 'FY' | 'SY' | 'TY' | 'BE' | 'OTHER';

export interface YearCategoryMeta {
  key: Exclude<AcademicYearKey, 'ALL'>;
  label: string;
  shortLabel: string;
  codeHint: string;
}

export const YEAR_CATEGORIES: YearCategoryMeta[] = [
  { key: 'FY', label: '1st Year', shortLabel: '1st Year', codeHint: 'FE / FY' },
  { key: 'SY', label: '2nd Year', shortLabel: '2nd Year', codeHint: 'SE / SY' },
  { key: 'TY', label: '3rd Year', shortLabel: '3rd Year', codeHint: 'TE / TY' },
  { key: 'BE', label: '4th Year', shortLabel: '4th Year', codeHint: 'BE / B.Tech' },
  { key: 'OTHER', label: 'Other', shortLabel: 'Other', codeHint: 'General' }
];

/**
 * Classifies raw college class names (e.g., "TE(Civil)", "S.Y.(A)", "B.Tech(B)", "FE-C", "Final Year")
 * into standardized academic year buckets.
 */
export function classifyClassYear(className: string): Exclude<AcademicYearKey, 'ALL'> {
  const normalized = (className || '').trim();
  if (!normalized) return 'OTHER';

  // 1st Year: FE, F.E., FY, F.Y., FYDiploma, First Year, 1st Year
  if (/^(f\.?\s*e\.?|f\.?\s*y\.?|first\s*year|1st\s*year)/i.test(normalized)) {
    return 'FY';
  }

  // 2nd Year: SE, S.E., SY, S.Y., Second Year, 2nd Year
  if (/^(s\.?\s*e\.?|s\.?\s*y\.?|second\s*year|2nd\s*year)/i.test(normalized)) {
    return 'SY';
  }

  // 3rd Year: TE, T.E., TY, T.Y., Third Year, 3rd Year
  if (/^(t\.?\s*e\.?|t\.?\s*y\.?|third\s*year|3rd\s*year)/i.test(normalized)) {
    return 'TY';
  }

  // 4th Year: BE, B.E., B.Tech, BTech, Final Year, Fourth Year, 4th Year
  if (/^(b\.?\s*e\.?|b\.?\s*tech|final\s*year|fourth\s*year|4th\s*year)/i.test(normalized)) {
    return 'BE';
  }

  // Secondary check if year token appears inside string
  if (/\b(fe|fy|first\s*year)\b/i.test(normalized)) return 'FY';
  if (/\b(se|sy|second\s*year)\b/i.test(normalized)) return 'SY';
  if (/\b(te|ty|third\s*year)\b/i.test(normalized)) return 'TY';
  if (/\b(be|b\.?tech|final\s*year)\b/i.test(normalized)) return 'BE';

  return 'OTHER';
}

export function getYearMeta(yearKey: AcademicYearKey): { label: string; codeHint: string } {
  if (yearKey === 'ALL') return { label: 'All Years', codeHint: 'FY–BE' };
  const found = YEAR_CATEGORIES.find(y => y.key === yearKey);
  return found ? { label: found.label, codeHint: found.codeHint } : { label: 'Other', codeHint: '' };
}

export function normalizeDepartmentCode(dept: string): string {
  const clean = (dept || '').trim().toUpperCase();
  if (!clean) return 'GENERAL';
  if (clean.includes('CIVIL') || clean === 'CE') return 'CE';
  if (clean.includes('MECH') || clean === 'MRE') return 'MRE';
  if (clean.includes('CSE') || clean.includes('COMP')) return 'CSE';
  if (clean === 'ECE') return 'ECE';
  if (clean === 'ETC' || clean.includes('EXTC')) return 'ETC';
  if (clean === 'FE' || clean === 'FY' || clean.includes('FIRST')) return 'FE';
  return clean;
}

export function getDepartmentLabel(dept: string): string {
  const code = normalizeDepartmentCode(dept);
  const map: Record<string, string> = {
    CE: 'Civil (CE)',
    MRE: 'Mechanical (MRE)',
    CSE: 'Computer Science (CSE)',
    ECE: 'Electronics & Comp. (ECE)',
    ETC: 'Electronics & Telecom (ETC)',
    FE: 'First Year (FE)',
    GENERAL: 'General'
  };
  return map[code] || code;
}
