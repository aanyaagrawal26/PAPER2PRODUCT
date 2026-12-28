import type { Algorithm, Dataset, Metric } from '@/types';

// ─── Utility ────────────────────────────────────────────────────────────────

function generateId(prefix: string, index: number): string {
  return `${prefix}-${Date.now()}-${index}`;
}

// ─── Title ──────────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Returns the first non-empty line of the extracted text,
 * trimmed and capped at 200 characters. Works well for PDFs whose first
 * text run is the paper title; may fail for papers with cover artwork.
 */
export function extractTitle(text: string): string {
  const lines = text.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      return trimmed.slice(0, 200);
    }
  }
  return 'Unknown Title';
}

// ─── Authors ────────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Looks for lines containing common author-block patterns
 * (commas separating names, superscript-style markers like "1", affiliation
 * keywords). Takes the best-matching lines in the first 50 lines after the
 * title. Split on commas or semicolons.
 */
export function extractAuthors(text: string): string[] {
  const lines = text.split('\n').slice(0, 50);

  // Look for lines that look like a list of personal names
  const namePattern = /^[A-Z][a-z]+([ \-][A-Z][a-z]+)+/;
  const affiliationKeywords = /university|institute|department|lab|research|@/i;

  const candidates: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    if (affiliationKeywords.test(trimmed)) continue;
    if (namePattern.test(trimmed)) {
      // Split on comma or semicolon, keep entries that look like names
      const parts = trimmed
        .split(/[,;]/)
        .map((p) => p.replace(/\d+/g, '').trim())
        .filter((p) => p.length > 2 && namePattern.test(p));
      if (parts.length > 0) {
        candidates.push(...parts);
        break;
      }
    }
  }

  return candidates.length > 0 ? candidates : [];
}

// ─── Abstract ───────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Extracts the text between the keyword 'Abstract' and the keyword
 * 'Introduction' (case-insensitive). Returns an empty string if neither
 * boundary is found.
 */
export function extractAbstract(text: string): string {
  const abstractMatch = text.match(/\bAbstract\b[.:\s]*([\s\S]*?)(?=\b1\.?\s*Introduction\b|\bIntroduction\b)/i);
  if (abstractMatch && abstractMatch[1]) {
    return abstractMatch[1].trim().replace(/\s+/g, ' ');
  }
  return '';
}

// ─── Algorithms ─────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Scans for lines containing trigger keywords ('Algorithm',
 * 'Procedure', 'Method:', 'Alg.') and captures a short surrounding window
 * as the pseudocode. This is best-effort and will produce false positives
 * on prose text that mentions these words.
 */
export function extractAlgorithms(text: string, paperId: string): Algorithm[] {
  const lines = text.split('\n');
  const results: Algorithm[] = [];
  const triggerPattern = /\b(Algorithm|Procedure|Alg\.)\s*\d*[:.\s]/i;
  const seen = new Set<string>();

  lines.forEach((line, idx) => {
    if (triggerPattern.test(line)) {
      const name = line.trim().slice(0, 80) || `Algorithm ${results.length + 1}`;
      if (seen.has(name)) return;
      seen.add(name);

      // Capture up to 10 lines following as pseudocode
      const pseudocode = lines
        .slice(idx + 1, idx + 11)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      results.push({
        id: generateId('algo', results.length),
        name,
        description: `Extracted via keyword heuristic from paper text. Review for accuracy.`,
        complexity: 'Unknown — review paper',
        pseudocode: pseudocode.length > 0 ? pseudocode : ['(pseudocode not captured)'],
        paperId,
      });
    }
  });

  return results;
}

// ─── Datasets ───────────────────────────────────────────────────────────────

const KNOWN_DATASETS: Array<{ name: string; pattern: RegExp; description: string }> = [
  { name: 'ImageNet', pattern: /\bImageNet\b/i, description: 'Large-scale visual recognition dataset (1.2M images, 1000 classes).' },
  { name: 'CIFAR-10', pattern: /\bCIFAR-?10\b/i, description: '60 000 32×32 colour images in 10 classes.' },
  { name: 'CIFAR-100', pattern: /\bCIFAR-?100\b/i, description: '60 000 32×32 colour images in 100 classes.' },
  { name: 'MNIST', pattern: /\bMNIST\b/i, description: 'Handwritten digit recognition dataset (70 000 images).' },
  { name: 'MS COCO', pattern: /\bCOCO\b|\bMS.?COCO\b/i, description: 'Common Objects in Context detection and segmentation dataset.' },
  { name: 'SQuAD', pattern: /\bSQuAD\b/i, description: 'Stanford Question Answering Dataset for reading comprehension.' },
  { name: 'Penn Treebank', pattern: /\bPenn Treebank\b/i, description: 'Syntactically annotated corpus for NLP benchmarking.' },
  { name: 'WikiText', pattern: /\bWikiText\b/i, description: 'Language modelling dataset derived from Wikipedia.' },
  { name: 'VOC', pattern: /\bPASCAL.?VOC\b|\bVOC\s?20\d\d\b/i, description: 'PASCAL Visual Object Classes challenge dataset.' },
];

/**
 * HEURISTIC: Checks for occurrences of known dataset names in the text.
 * Returns one Dataset object per unique match.
 */
export function extractDatasets(text: string, paperId: string): Dataset[] {
  const results: Dataset[] = [];

  KNOWN_DATASETS.forEach(({ name, pattern, description }, idx) => {
    if (pattern.test(text)) {
      results.push({
        id: generateId('ds', idx),
        name,
        description,
        size: 'See paper for details',
        paperId,
      });
    }
  });

  return results;
}

// ─── Metrics ────────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Searches for metric value patterns such as "accuracy: 92.1%",
 * "top-1: 75.3", "F1 score of 0.91". Extracts name and numeric value.
 * Results should be reviewed; pattern matching can produce false positives.
 */
export function extractMetrics(text: string, paperId: string): Metric[] {
  const metricPatterns: Array<{ name: string; pattern: RegExp; unit: string }> = [
    { name: 'Top-1 Accuracy', pattern: /top-?1\s*(?:accuracy|error)?[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
    { name: 'Top-5 Accuracy', pattern: /top-?5\s*(?:accuracy|error)?[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
    { name: 'Accuracy', pattern: /\baccuracy\b[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
    { name: 'Precision', pattern: /\bprecision\b[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
    { name: 'Recall', pattern: /\brecall\b[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
    { name: 'F1 Score', pattern: /\bF-?1\s*(?:score)?[:=\s]+(\d+\.?\d*)/i, unit: '' },
    { name: 'BLEU', pattern: /\bBLEU\s*(?:score)?[:=\s]+(\d+\.?\d*)/i, unit: '' },
    { name: 'Perplexity', pattern: /\bperplexity\b[:=\s]+(\d+\.?\d*)/i, unit: '' },
    { name: 'mAP', pattern: /\bmAP\b[:=\s]+(\d+\.?\d*)/i, unit: '%' },
    { name: 'Error Rate', pattern: /\berror\s*rate\b[:=\s]+(\d+\.?\d*)\s*%?/i, unit: '%' },
  ];

  const results: Metric[] = [];

  metricPatterns.forEach(({ name, pattern, unit }, idx) => {
    const match = text.match(pattern);
    if (match && match[1]) {
      results.push({
        id: generateId('metric', idx),
        name,
        value: match[1],
        unit,
        paperId,
        isDemo: false,
      });
    }
  });

  return results;
}

// ─── Year ────────────────────────────────────────────────────────────────────

/**
 * HEURISTIC: Finds the first four-digit year in the range 1900–2099
 * within the first 500 characters of the text (where copyright lines
 * and submission dates typically appear).
 */
export function extractYear(text: string): number {
  const excerpt = text.slice(0, 500);
  const match = excerpt.match(/\b(19|20)\d{2}\b/);
  if (match) {
    return parseInt(match[0], 10);
  }
  return new Date().getFullYear();
}
