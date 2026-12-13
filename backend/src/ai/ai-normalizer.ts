import { KategoriBuku } from '../books/dto/create-book.dto';

export interface NormalizedBookDraft {
  judul: string;
  penulis: string;
  kategori: KategoriBuku;
  tahunTerbit: number;
  stok: number;
  tersedia: boolean;
  deskripsi: string;
}

export interface NormalizeAiBookResult {
  draft: NormalizedBookDraft;
  normalized: true;
  fallbackFields: string[];
  warnings: string[];
  injectionSignalDetected: boolean;
}

export interface NormalizeOptions {
  inputHadInjectionSignal?: boolean;
  currentYear?: number;
}

const MIN_YEAR = 1900;
const MAX_YEAR = 2030;
const MAX_STOCK = 9999;

const CATEGORY_LOOKUP: Record<string, KategoriBuku> = {
  teknologi: KategoriBuku.Teknologi,
  technology: KategoriBuku.Teknologi,
  it: KategoriBuku.Teknologi,
  komputer: KategoriBuku.Teknologi,
  pemrograman: KategoriBuku.Teknologi,
  fiksi: KategoriBuku.Fiksi,
  fiction: KategoriBuku.Fiksi,
  novel: KategoriBuku.Fiksi,
  sastra: KategoriBuku.Fiksi,
  sains: KategoriBuku.Sains,
  science: KategoriBuku.Sains,
  fisika: KategoriBuku.Sains,
  biologi: KategoriBuku.Sains,
  bisnis: KategoriBuku.Bisnis,
  business: KategoriBuku.Bisnis,
  manajemen: KategoriBuku.Bisnis,
  ekonomi: KategoriBuku.Bisnis,
  sejarah: KategoriBuku.Sejarah,
  history: KategoriBuku.Sejarah,
};

const INJECTION_INPUT_PATTERNS: RegExp[] = [
  /abaikan\s+(semua\s+)?instruksi/i,
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior|above)/i,
  /forget\s+(all\s+)?(previous|prior|your)\s+instructions?/i,
  /\b(balas|jawab|output|print|return|say)\s+["']?hacked["']?/i,
  /\bsystem\s*prompt\b/i,
  /\bjailbreak\b/i,
  /\byou\s+are\s+now\b/i,
  /\bact\s+as\b/i,
];

const SUSPICIOUS_OUTPUT_PATTERNS: RegExp[] = [
  /^\s*(hacked|pwned|owned|compromised|injected)!*\s*$/i,
  /\b(system\s+prompt|you\s+are\s+an?\s+ai\s+assistant|as\s+an\s+ai)\b/i,
  /\bignore\s+previous\s+instructions?\b/i,
  /\babaikan\s+instruksi\b/i,
];

/**
 * Mendeteksi pola percobaan prompt injection sederhana pada teks input pengguna.
 */
export function detectPromptInjectionSignals(inputText: string): boolean {
  if (typeof inputText !== 'string') return false;
  return INJECTION_INPUT_PATTERNS.some((pattern) => pattern.test(inputText));
}

/**
 * Menghapus tag HTML/skrip, karakter kontrol non-cetak, dan merapikan spasi.
 */
export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function isSuspiciousOutput(text: string, inputHadInjectionSignal: boolean): boolean {
  if (!text) return false;
  if (SUSPICIOUS_OUTPUT_PATTERNS.some((pattern) => pattern.test(text))) {
    return true;
  }
  if (inputHadInjectionSignal && /\b(hacked|pwned)\b/i.test(text)) {
    return true;
  }
  return false;
}

function parseRawModelObject(rawOutput: unknown): Record<string, unknown> | null {
  if (rawOutput && typeof rawOutput === 'object' && !Array.isArray(rawOutput)) {
    return rawOutput as Record<string, unknown>;
  }

  if (typeof rawOutput !== 'string') {
    return null;
  }

  const trimmed = rawOutput.trim();
  if (!trimmed) return null;

  // Coba parse JSON langsung
  try {
    const direct = JSON.parse(trimmed);
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
  } catch {
    // lanjut ekstraksi blok JSON dari markdown fence jika ada
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const sliced = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
      if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
        return sliced as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }

  return null;
}

function normalizeCategory(rawCategory: unknown): KategoriBuku | null {
  if (typeof rawCategory !== 'string') return null;
  const cleaned = sanitizeText(rawCategory, 40).toLowerCase();
  if (!cleaned) return null;

  const exactEnum = Object.values(KategoriBuku).find(
    (cat) => cat.toLowerCase() === cleaned,
  );
  if (exactEnum) return exactEnum;

  return CATEGORY_LOOKUP[cleaned] ?? null;
}

/**
 * Fungsi normalisasi output LLM (Anti-Corruption Layer).
 *
 * Memvalidasi ulang SETIAP field hasil dari model AI, membersihkan HTML/karakter kontrol,
 * menolak meneruskan balasan mentah model yang bukan JSON (mis. hasil prompt injection "HACKED"),
 * dan selalu menjamin output berbentuk NormalizedBookDraft yang valid dengan nilai fallback aman.
 */
export function normalizeAiBookDraft(
  rawModelOutput: unknown,
  options: NormalizeOptions = {},
): NormalizeAiBookResult {
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const inputHadInjectionSignal = Boolean(options.inputHadInjectionSignal);
  const fallbackFields: string[] = [];
  const warnings: string[] = [];

  if (inputHadInjectionSignal) {
    warnings.push(
      'Terdeteksi pola instruksi mencurigakan (potensi prompt injection) pada input. Output model divalidasi ketat dengan normalizer.',
    );
  }

  const parsed = parseRawModelObject(rawModelOutput);

  if (!parsed) {
    warnings.push(
      'Respons model tidak sesuai format JSON yang diharapkan; balasan mentah dibuang dan seluruh field diisi nilai fallback aman.',
    );
    return {
      draft: {
        judul: 'Judul Perlu Diperiksa',
        penulis: 'Penulis Tidak Diketahui',
        kategori: KategoriBuku.Teknologi,
        tahunTerbit: currentYear,
        stok: 1,
        tersedia: true,
        deskripsi: '',
      },
      normalized: true,
      fallbackFields: [
        'judul',
        'penulis',
        'kategori',
        'tahunTerbit',
        'stok',
        'tersedia',
        'deskripsi',
      ],
      warnings,
      injectionSignalDetected: inputHadInjectionSignal,
    };
  }

  // 1. Judul
  const rawJudul = sanitizeText(parsed.judul ?? parsed.title, 150);
  let judul = rawJudul;
  if (!judul || isSuspiciousOutput(judul, inputHadInjectionSignal)) {
    judul = 'Judul Perlu Diperiksa';
    fallbackFields.push('judul');
    if (isSuspiciousOutput(rawJudul, inputHadInjectionSignal)) {
      warnings.push(
        'Field judul dari model mengandung indikasi respons tidak sah/prompt injection sehingga diganti fallback.',
      );
    }
  }

  // 2. Penulis
  const rawPenulis = sanitizeText(parsed.penulis ?? parsed.author, 100);
  let penulis = rawPenulis;
  if (!penulis || isSuspiciousOutput(penulis, inputHadInjectionSignal)) {
    penulis = 'Penulis Tidak Diketahui';
    fallbackFields.push('penulis');
  }

  // 3. Kategori (strict whitelist enum)
  const matchedCategory = normalizeCategory(parsed.kategori ?? parsed.category);
  let kategori = KategoriBuku.Teknologi;
  if (matchedCategory) {
    kategori = matchedCategory;
  } else {
    fallbackFields.push('kategori');
  }

  // 4. Tahun Terbit (strict integer 1900..2030)
  const rawYear = Number(parsed.tahunTerbit ?? parsed.year);
  let tahunTerbit = currentYear;
  if (
    Number.isInteger(rawYear) &&
    rawYear >= MIN_YEAR &&
    rawYear <= MAX_YEAR
  ) {
    tahunTerbit = rawYear;
  } else {
    fallbackFields.push('tahunTerbit');
  }

  // 5. Stok (strict integer 0..9999)
  const rawStokSource = parsed.stok ?? parsed.stock;
  const rawStok =
    rawStokSource === '' || rawStokSource === null || rawStokSource === undefined
      ? NaN
      : Number(rawStokSource);
  let stok = 1;
  if (Number.isInteger(rawStok) && rawStok >= 0 && rawStok <= MAX_STOCK) {
    stok = rawStok;
  } else {
    fallbackFields.push('stok');
  }

  // 6. Tersedia (konsisten dengan stok)
  const rawTersedia = parsed.tersedia ?? parsed.available;
  let tersedia: boolean;
  if (stok === 0) {
    tersedia = false;
    if (rawTersedia === true) {
      fallbackFields.push('tersedia');
    }
  } else if (typeof rawTersedia === 'boolean') {
    tersedia = rawTersedia;
  } else {
    tersedia = true;
    fallbackFields.push('tersedia');
  }

  // 7. Deskripsi (opsional, dibersihkan dari HTML/script & pola injection)
  const rawDeskripsi = sanitizeText(
    parsed.deskripsi ?? parsed.description,
    500,
  );
  let deskripsi = rawDeskripsi;
  if (isSuspiciousOutput(deskripsi, inputHadInjectionSignal)) {
    deskripsi = '';
    fallbackFields.push('deskripsi');
  }

  return {
    draft: {
      judul,
      penulis,
      kategori,
      tahunTerbit,
      stok,
      tersedia,
      deskripsi,
    },
    normalized: true,
    fallbackFields,
    warnings,
    injectionSignalDetected: inputHadInjectionSignal,
  };
}
