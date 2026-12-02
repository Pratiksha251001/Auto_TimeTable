const KNOWN_SUBJECT_CODES: [RegExp, string][] = [
  [/\bdata\s+struct/i, 'DSA'],
  [/\bdatabase\s+management/i, 'DBMS'],
  [/\boperating\s+system/i, 'OS'],
  [/\bcomputer\s+network/i, 'CN'],
  [/\bcomputer\s+organization/i, 'COA'],
  [/\bcomputer\s+architecture/i, 'CA'],
  [/\bcomputer\s+graphics/i, 'CG'],
  [/\bobject\s+oriented\s+programming/i, 'OOP'],
  [/\bsoftware\s+engineering/i, 'SE'],
  [/\bartificial\s+intelligence/i, 'AI'],
  [/\bmachine\s+learning/i, 'ML'],
  [/\bdeep\s+learning/i, 'DL'],
  [/\bdata\s+science/i, 'DS'],
  [/\bdata\s+mining/i, 'DM'],
  [/\bdiscrete\s+math/i, 'DM'],
  [/\bdesign\s+and\s+analysis\s+of\s+alg/i, 'DAA'],
  [/\btheory\s+of\s+computation/i, 'TOC'],
  [/\bcompiler\s+design/i, 'CD'],
  [/\bcloud\s+computing/i, 'CC'],
  [/\bcyber\s+security/i, 'CS'],
  [/\binformation\s+security/i, 'IS'],
  [/\binternet\s+of\s+things/i, 'IoT'],
  [/\bweb\s+technolog/i, 'WT'],
  [/\bweb\s+engineering/i, 'WE'],
  [/\bweb\s+development/i, 'WD'],
  [/\bpython/i, 'PY'],
  [/\bjava\s+programming/i, 'JAVA'],
  [/\bmicroprocessor/i, 'MP'],
  [/\bdigital\s+electronic/i, 'DE'],
  [/\bdigital\s+logic/i, 'DLD'],
  [/\bembedded\s+system/i, 'ES'],
  [/\bdistributed\s+system/i, 'DSY'],
  [/\bnatural\s+language\s+processing/i, 'NLP'],
  [/\bhuman\s+computer\s+interaction/i, 'HCI'],
  [/\bblockchain/i, 'BC'],
  [/\bbig\s+data/i, 'BDA'],
  [/\bengineering\s+math/i, 'EM'],
  [/\bengineering\s+physics/i, 'EP'],
  [/\bengineering\s+chemistry/i, 'EC'],
  [/\bcommunication\s+skill/i, 'CSK']
];

const STOP_WORDS = new Set([
  'and',
  'of',
  'in',
  'for',
  'to',
  'the',
  'with',
  'using',
  'on',
  'by',
  'a',
  'an',
  'lab',
  'laboratory',
  'practical',
  'practicals',
  'theory',
  'lecture',
  'tutorial',
  'i',
  'ii',
  'iii',
  'iv'
]);

/**
 * Converts a full subject title into an intuitive, compact short code for timetable cells.
 * Examples:
 * - "Data Structures" -> "DSA"
 * - "Database Management Systems" -> "DBMS"
 * - "Computer Networks Lab" -> "CN"
 * - "Big Data Analytics" -> "BDA"
 * - "Digital Signal Processing" -> "DSP"
 */
export function getShortSubjectName(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return '';

  // Remove parenthesized codes if present, or extract an explicit short code in parens like "Data Structures (DSA)"
  const parenCodeMatch = trimmed.match(/\(([A-Z]{2,6})\)/);
  if (parenCodeMatch) {
    return parenCodeMatch[1];
  }

  // Strip trailing "Lab" / "Practical" for clean code derivation (the UI cell already tags Lab vs Theory)
  const cleaned = trimmed
    .replace(/\b(practical|practicals|laboratory|lab|theory)\b/gi, '')
    .replace(/[()[\],:/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return trimmed.slice(0, 4).toUpperCase();

  // Already a short acronym (e.g., "DSA", "OS", "CN", "DBMS", "AI", "ML")
  if (/^[A-Za-z0-9]{2,5}$/.test(cleaned) && !cleaned.includes(' ')) {
    return cleaned.toUpperCase();
  }

  // Match well-known engineering/CS subject abbreviations
  for (const [pattern, code] of KNOWN_SUBJECT_CODES) {
    if (pattern.test(cleaned)) {
      return code;
    }
  }

  // Extract first letters of meaningful words
  const words = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = words.filter(w => !STOP_WORDS.has(w.toLowerCase()));
  const sourceWords = meaningful.length > 0 ? meaningful : words;

  if (sourceWords.length >= 2) {
    return sourceWords
      .map(w => w[0].toUpperCase())
      .join('')
      .slice(0, 5);
  }

  // Single long word fallback (e.g. "Algorithms" -> "ALG", "Statistics" -> "STAT")
  return sourceWords[0].slice(0, 4).toUpperCase();
}
