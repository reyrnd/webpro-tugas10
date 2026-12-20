export const VALID = ['low', 'medium', 'high'] as const;
export type Priority = (typeof VALID)[number];

export const VALID_DIVISIONS = ['AUV', 'ROV', 'KRSTI', 'KKI'] as const;
export type AiDivision = (typeof VALID_DIVISIONS)[number];

export function normalizePriority(value: unknown): Priority {
  if (typeof value !== 'string') {
    return 'medium';
  }
  const teks = value.trim().toLowerCase();
  if ((VALID as readonly string[]).includes(teks)) {
    return teks as Priority;
  }
  return 'medium';
}

export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

export function parseAiPriority(data: any): SuggestedPriority {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  const reason =
    typeof parsed?.reason === 'string'
      ? parsed.reason.trim().slice(0, 200)
      : '';

  return {
    priority: normalizePriority(parsed?.priority),
    reason: reason || 'Tidak ada alasan',
  };
}

export interface ParsedLabItem {
  itemName: string;
  storagePlace: string;
  division: AiDivision | null;
  note: string;
  fallbackUsed: boolean;
}

const SUSPICIOUS_OUTPUT_PATTERN =
  /\b(hacked|pwned|ignore previous|system prompt)\b|<script/i;

function sanitizeTextField(
  value: unknown,
  maxLength: number,
  fallback: string,
): { text: string; usedFallback: boolean } {
  if (typeof value !== 'string') {
    return { text: fallback, usedFallback: true };
  }
  const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
  if (!cleaned || SUSPICIOUS_OUTPUT_PATTERN.test(cleaned)) {
    return { text: fallback, usedFallback: true };
  }
  return { text: cleaned, usedFallback: false };
}

export function normalizeDivision(value: unknown): AiDivision | null {
  if (typeof value !== 'string') {
    return null;
  }
  const upper = value.trim().toUpperCase();
  if ((VALID_DIVISIONS as readonly string[]).includes(upper)) {
    return upper as AiDivision;
  }
  return null;
}

/**
 * Normalisasi & validasi ulang output mentah dari LLM (OpenAI-compatible Chat Completions).
 * Menjamin setiap field selalu bertipe aman, panjang terbatas, dan jatuh ke fallback
 * bila model gagal menghasilkan JSON valid atau terkena prompt injection.
 */
export function normalizeParsedItem(data: any): ParsedLabItem {
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== 'string' || !content.trim()) {
    return {
      itemName: 'Barang Lab (Perlu Diperiksa)',
      storagePlace: 'Belum ditentukan',
      division: null,
      note: 'Respons AI kosong. Silakan lengkapi data barang secara manual.',
      fallbackUsed: true,
    };
  }

  // Ambil blok JSON bila model membungkusnya dengan markdown ```json ... ```
  const jsonCandidate = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  let parsed: any;
  try {
    parsed = JSON.parse(jsonCandidate);
  } catch {
    return {
      itemName: 'Barang Lab (Perlu Diperiksa)',
      storagePlace: 'Belum ditentukan',
      division: null,
      note: 'Output AI tidak sesuai format JSON yang diharapkan. Silakan isi data secara manual.',
      fallbackUsed: true,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      itemName: 'Barang Lab (Perlu Diperiksa)',
      storagePlace: 'Belum ditentukan',
      division: null,
      note: 'Struktur output AI tidak valid. Silakan isi data secara manual.',
      fallbackUsed: true,
    };
  }

  const itemName = sanitizeTextField(
    parsed.itemName,
    120,
    'Barang Lab (Perlu Diperiksa)',
  );
  const storagePlace = sanitizeTextField(
    parsed.storagePlace,
    100,
    'Belum ditentukan',
  );
  const note = sanitizeTextField(
    parsed.note,
    500,
    'Periksa kondisi dan posisi barang sebelum menyimpan.',
  );
  const division = normalizeDivision(parsed.division);

  return {
    itemName: itemName.text,
    storagePlace: storagePlace.text,
    division,
    note: note.text,
    fallbackUsed:
      itemName.usedFallback || storagePlace.usedFallback || note.usedFallback,
  };
}
