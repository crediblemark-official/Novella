export interface PricingParams {
  pages: number;
  copies: number;
  bookSize: 'A5' | 'Unesco' | 'B5' | 'A6 Saku' | 'A6' | 'A4' | string;
  addons: string[];
  printType?: 'BW' | 'FC' | string;
  paperType?: 'standard' | 'premium' | string;
  coverType?: 'Soft Cover' | 'Hard Cover' | string;
}

export interface PriceSuggestionCopies {
  targetCopies: number;
  addedCopies: number;
  newTotal: number;
  diff: number;
  newPricePerBook: number;
  label: string;
  description: string;
  badge?: string;
  reason?: 'tier_discount' | 'round_price';
}

export interface PriceSuggestionAddon {
  addonName: string;
  addonPrice: number;
  newTotal: number;
  diff: number;
  label: string;
  description: string;
}

export interface PriceSuggestions {
  isOdd: boolean;
  copies?: PriceSuggestionCopies;
  addon?: PriceSuggestionAddon;
}

export interface PricingResult {
  basePrice: number;
  originalPrice: number;
  extraCopies: number;
  extraPages: number;
  sizeCost: number;
  addonsCost: number;
  totalPrice: number;
  pricePerBook: number;
  suggestions?: PriceSuggestions;
  details: {
    baseCopies: number;
    basePages: number;
    sizeName: string;
    printType: string;
    paperType: string;
    coverType: string;
    addonItems: { name: string; price: number }[];
    standardSpecs: string;
  };
}

export const BASE_PRICE = 150_000;
export const ORIGINAL_BASE_PRICE = 450_000;
export const BASE_COPIES = 5;
export const BASE_PAGES = 100;
export const STANDARD_SPECS = 'Sudah Termasuk: ISBN Resmi, Desain Cover, Layout Naskah, Soft Cover Ivory 230/260 gr, Lem Panas Kuat, Bookmark, Wrapping & Packing';

// Matriks Resmi Tarif Cetak per Halaman Penerbit Novella
export const NOVELLA_PRINT_RATES: Record<string, Record<string, { standard: number; premium: number }>> = {
  BW: {
    'A6': { standard: 130, premium: 130 },
    'A5': { standard: 300, premium: 275 },
    'Unesco': { standard: 300, premium: 275 },
    'B5': { standard: 550, premium: 600 },
    'A4': { standard: 550, premium: 600 },
  },
  BW_DISCOUNT: {
    'A6': { standard: 115, premium: 115 },
    'A5': { standard: 200, premium: 225 },
    'Unesco': { standard: 200, premium: 225 },
    'B5': { standard: 400, premium: 420 },
    'A4': { standard: 400, premium: 420 },
  },
  FC: {
    'A6': { standard: 350, premium: 350 },
    'A5': { standard: 520, premium: 550 },
    'Unesco': { standard: 520, premium: 550 },
    'B5': { standard: 1050, premium: 1100 },
    'A4': { standard: 1050, premium: 1100 },
  },
};

// Tarif Finishing Hard Cover (Cover + Laminasi + Binding + Shrink + Pita)
export const HARD_COVER_RATES: Record<string, number> = {
  'A6': 25_000,
  'A5': 25_000,
  'Unesco': 35_000,
  'B5': 45_000,
  'A4': 45_000,
};

export const BOOK_SIZES: Record<string, { label: string; dimension: string; ratePerCopy: number }> = {
  'A5': { label: 'A5', dimension: '14.8 × 21 cm', ratePerCopy: 0 },
  'Unesco': { label: 'Unesco', dimension: '15.5 × 23 cm', ratePerCopy: 0 },
  'B5': { label: 'B5', dimension: '17.6 × 25 cm', ratePerCopy: 5_000 },
  'A6 Saku': { label: 'A6 Saku', dimension: '10.5 × 14.8 cm', ratePerCopy: 0 },
  'A6': { label: 'A6 Saku', dimension: '10.5 × 14.8 cm', ratePerCopy: 0 },
  'A4': { label: 'A4', dimension: '21 × 29.7 cm', ratePerCopy: 5_000 },
};

// Daftar Add-on Resmi Penerbit Novella Sesuai Ketentuan Redaksi
export const ADDON_PRICES: Record<string, number> = {
  'E-Sertifikat': 10_000,
  'E-Sertifikat Penulis': 10_000,
  'Ebook Tanpa Watermark': 250_000,
  'File Ebook Tanpa Watermark': 250_000,
  'Revisi Ringan Cover': 10_000,
  'Per Sekali Revisi Cover': 10_000,
  'Revisi Ringan Layout': 10_000,
  'Per Sekali Layout (ringan) Cover': 10_000,
  'Request Model Cover': 500_000,
  'Request Model Cover (Sedang)': 500_000,
  'Request Model Layout': 1_000_000,
  'Request Model Layout (Sedang)': 1_000_000,
  'Cetak 2 Dummy': 200_000,
  'Cetak 2 Buku Dummy': 200_000,
  'Video Promosi': 250_000,
  'Video Promosi Buku': 250_000,
  'ISBN Resmi': 75_000,
  'ISBN Resmi & Barcode': 75_000,
  'Layout & Sampul': 50_000,
  'Tata Letak & Desain Sampul': 50_000,
  'Proofreading': 100_000,
  'Penyuntingan (Proofreading)': 100_000,
  'Pembatas Buku': 25_000,
  'Pembatas Buku Custom': 25_000,
};

export function resolvePaperRate(paper: string = 'bp57', printType: 'BW' | 'FC', cat: string, copies: number = 5) {
  const isBP = paper === 'bp57' || paper === 'bp72' || paper.toLowerCase().includes('bp') || paper.toLowerCase().includes('bookpaper');
  const isHeavy = paper === 'bp72' || paper === 'hvs80' || paper === 'premium';
  const isDiscount = copies >= 50;
  let rate = 300;
  if (printType === 'FC') {
    rate = cat === 'A6' ? 350 : cat === 'B5' ? (isBP ? 1100 : 1050) : (isBP ? 550 : 520);
  } else if (isDiscount) {
    rate = cat === 'A6' ? 115 : cat === 'B5' ? (isHeavy ? 420 : 400) : (isHeavy ? 225 : 200);
  } else {
    rate = cat === 'A6' ? 130 : cat === 'B5' ? (isHeavy ? 600 : 550) : (isHeavy ? 275 : 300);
  }
  const label = isBP ? (isHeavy ? 'Bookpaper 72 gr' : 'Bookpaper 57 gr') : (isHeavy ? 'HVS 80 gr' : 'HVS 70 gr');
  return { rate, label, isHeavy, isBP, isDiscount };
}

function computeBookPricing(
  pages: number,
  copies: number,
  paperType: string,
  printType: 'BW' | 'FC',
  cat: string,
  isHardCover: boolean,
  hardCoverRate: number,
) {
  const { rate, label: paperLabel } = resolvePaperRate(paperType, printType, cat, copies);
  const pageRate = isHardCover ? Math.max(50, rate - (printType === 'FC' ? 50 : 10)) : rate;
  const costPerBook = (pages * pageRate) + hardCoverRate;
  return { pageRate, paperLabel, costPerBook };
}

export function calculatePrice(params: PricingParams): PricingResult {
  const pages = Math.max(24, Math.min(600, Math.round(params.pages || 100)));
  const copies = Math.max(5, Math.min(1000, Math.round(params.copies || 5)));
  const sizeKey = params.bookSize || 'A5';
  const cat = (sizeKey === 'B5' || sizeKey === 'A4') ? 'B5' : (sizeKey === 'A6' || sizeKey === 'A6 Saku') ? 'A6' : 'A5';
  const sizeConfig = BOOK_SIZES[sizeKey] || BOOK_SIZES['A5']!;
  const printType = (params.printType === 'FC' ? 'FC' : 'BW') as 'BW' | 'FC';
  const paperType = params.paperType || 'bp57';
  const isHardCover = params.coverType === 'Hard Cover';

  const hardCoverSizeKey = sizeKey === 'Unesco' ? 'Unesco' : cat;
  const hardCoverRate = isHardCover ? (HARD_COVER_RATES[hardCoverSizeKey] || 25_000) : 0;

  const { pageRate, paperLabel, costPerBook } = computeBookPricing(
    pages,
    copies,
    paperType,
    printType,
    cat,
    isHardCover,
    hardCoverRate,
  );
  const totalPrintCost = copies * costPerBook;

  const originalPrepressFee = 300_000;

  const addonItems: { name: string; price: number }[] = [];
  for (const name of params.addons || []) {
    const price = ADDON_PRICES[name];
    if (typeof price === 'number') addonItems.push({ name, price });
  }

  const addonsCost = addonItems.reduce((acc, curr) => acc + curr.price, 0);
  const totalPrice = Math.max(BASE_PRICE, totalPrintCost) + addonsCost;
  const originalPrice = totalPrintCost + originalPrepressFee + addonsCost;
  const pricePerBook = Math.round(totalPrice / copies);

  const extraCopies = Math.max(0, copies - BASE_COPIES) * costPerBook;
  const extraPages = Math.min(copies, BASE_COPIES) * Math.max(0, pages - BASE_PAGES) * pageRate;
  const sizeCost = Math.max(0, (pageRate - 300) * pages * copies) + (isHardCover ? hardCoverRate * copies : 0);

  const suggestions = findPriceSuggestions(
    pages,
    copies,
    paperType,
    printType,
    cat,
    isHardCover,
    hardCoverRate,
    addonsCost,
    totalPrice,
    params.addons || [],
  );

  return {
    basePrice: BASE_PRICE,
    originalPrice,
    extraCopies,
    extraPages,
    sizeCost,
    addonsCost,
    totalPrice,
    pricePerBook,
    suggestions,
    details: {
      baseCopies: BASE_COPIES,
      basePages: BASE_PAGES,
      sizeName: sizeConfig.label,
      printType: printType === 'FC' ? 'Full Color (FC)' : 'Hitam Putih (BW)',
      paperType: paperLabel,
      coverType: isHardCover ? 'Hard Cover' : 'Soft Cover',
      addonItems,
      standardSpecs: STANDARD_SPECS,
    },
  };
}

function isValidCopyStep(n: number): boolean {
  if (n < 5 || n > 1000) return false;
  return n <= 50 ? n % 5 === 0 : n % 10 === 0;
}

function buildCopySuggestion(
  targetCopies: number,
  currentCopies: number,
  newTotal: number,
  totalPrice: number,
  reason: 'tier_discount' | 'round_price',
): PriceSuggestionCopies {
  const diff = newTotal - totalPrice;
  const addedCopies = targetCopies - currentCopies;
  const newPricePerBook = Math.round(newTotal / targetCopies);
  const formatId = (val: number) => 'Rp ' + Math.round(val).toLocaleString('id-ID');

  if (diff < 0) {
    return {
      targetCopies,
      addedCopies,
      newTotal,
      diff,
      newPricePerBook,
      badge: `Hemat ${formatId(Math.abs(diff))}`,
      reason,
      label: `Ambil ${targetCopies} eks (${formatId(newTotal)})`,
      description: `Masuk harga diskon 50+ eks! Anda hemat ${formatId(Math.abs(diff))} dan dapat ${addedCopies} buku lebih banyak (${formatId(newPricePerBook)}/eks).`,
    };
  }

  if (diff === 0) {
    return {
      targetCopies,
      addedCopies,
      newTotal,
      diff,
      newPricePerBook,
      badge: `Bonus +${addedCopies} Buku`,
      reason,
      label: `Ambil ${targetCopies} eks (${formatId(newTotal)})`,
      description: `Harga tetap ${formatId(newTotal)}, tapi masuk tier diskon sehingga dapat ${addedCopies} buku lebih banyak (${formatId(newPricePerBook)}/eks)!`,
    };
  }

  if (reason === 'tier_discount') {
    return {
      targetCopies,
      addedCopies,
      newTotal,
      diff,
      newPricePerBook,
      badge: 'Diskon 50+ Eks',
      reason,
      label: `Naik ke ${targetCopies} eks (${formatId(newTotal)})`,
      description: `Cukup tambah +${formatId(diff)} untuk dapat ${addedCopies} buku lagi (masuk tarif diskon, hemat jadi ${formatId(newPricePerBook)}/eks)!`,
    };
  }

  return {
    targetCopies,
    addedCopies,
    newTotal,
    diff,
    newPricePerBook,
    badge: `Genap ${formatId(newTotal)}`,
    reason,
    label: `Tambah jadi ${targetCopies} eks (${formatId(newTotal)})`,
    description: `Cukup tambah +${formatId(diff)} untuk dapat ${addedCopies} buku lagi (total pas ${formatId(newTotal)}). Biaya per buku jadi lebih hemat ${formatId(newPricePerBook)}/eks!`,
  };
}

function findPriceSuggestions(
  pages: number,
  currentCopies: number,
  paperType: string,
  printType: 'BW' | 'FC',
  cat: string,
  isHardCover: boolean,
  hardCoverRate: number,
  addonsCost: number,
  totalPrice: number,
  currentAddons: string[],
): PriceSuggestions | undefined {
  const isOdd = totalPrice % 50_000 !== 0;

  let bestCopy: PriceSuggestionCopies | undefined;

  // 1. Smart BW Tier-Discount Suggestion (when < 50 copies and upgrading to 50 is cheaper or high-value)
  if (printType === 'BW' && currentCopies < 50) {
    const { costPerBook: cost50 } = computeBookPricing(
      pages,
      50,
      paperType,
      printType,
      cat,
      isHardCover,
      hardCoverRate,
    );
    const total50 = Math.max(BASE_PRICE, 50 * cost50) + addonsCost;
    const isCheaperOrSame = total50 <= totalPrice;
    const isNearThresholdWithLowDelta = currentCopies >= 30 && (total50 - totalPrice) <= totalPrice * 0.25;

    if (isCheaperOrSame || isNearThresholdWithLowDelta) {
      bestCopy = buildCopySuggestion(50, currentCopies, total50, totalPrice, 'tier_discount');
    }
  }

  // 2. Odd-price rounding copy suggestion (only if no tier-discount suggestion was chosen)
  if (!bestCopy && isOdd) {
    const presetChips = [10, 25, 50, 100];
    const candidates: number[] = [];

    for (const p of presetChips) {
      if (p > currentCopies) candidates.push(p);
    }
    for (let n = currentCopies + 1; n <= Math.min(1000, currentCopies + 50); n++) {
      if (isValidCopyStep(n) && !candidates.includes(n)) candidates.push(n);
    }

    let bestCopyScore = -Infinity;
    for (const c of candidates) {
      const { costPerBook: candCostPerBook } = computeBookPricing(
        pages,
        c,
        paperType,
        printType,
        cat,
        isHardCover,
        hardCoverRate,
      );
      const candTotal = Math.max(BASE_PRICE, c * candCostPerBook) + addonsCost;
      if (candTotal % 50_000 === 0) {
        const isPreset = presetChips.includes(c);
        const isMultipleOf100k = candTotal % 100_000 === 0;
        const isMultipleOf5 = c % 5 === 0;

        let score = 0;
        if (candTotal <= totalPrice) score += 1000;
        if (isPreset) score += 500;
        if (isMultipleOf100k) score += 300;
        if (isMultipleOf5) score += 150;
        score -= (c - currentCopies) * 5;

        if (score > bestCopyScore) {
          bestCopyScore = score;
          bestCopy = buildCopySuggestion(c, currentCopies, candTotal, totalPrice, 'round_price');
        }
      }
    }
  }

  // 3. Add-on suggestions (when price is odd)
  const CANDIDATE_ADDONS = [
    'Pembatas Buku Custom',
    'E-Sertifikat Penulis',
    'Revisi Ringan Cover',
    'Revisi Ringan Layout',
    'Penyuntingan (Proofreading)',
    'Cetak 2 Dummy',
    'File Ebook Tanpa Watermark',
    'Video Promosi',
  ];

  let bestAddon: PriceSuggestionAddon | undefined;
  let bestAddonScore = -Infinity;

  if (isOdd) {
    for (const name of CANDIDATE_ADDONS) {
      if (currentAddons.includes(name)) continue;
      const price = ADDON_PRICES[name];
      if (typeof price !== 'number') continue;

      const candTotal = totalPrice + price;
      if (candTotal % 50_000 === 0) {
        let score = 1000 - (price / 1000);
        if (candTotal % 100_000 === 0) score += 200;

        if (score > bestAddonScore) {
          bestAddonScore = score;
          const formatId = (val: number) => 'Rp ' + Math.round(val).toLocaleString('id-ID');
          bestAddon = {
            addonName: name,
            addonPrice: price,
            newTotal: candTotal,
            diff: price,
            label: `Tambah ${name} (+${formatId(price)})`,
            description: `Cukup tambah +${formatId(price)} agar total pas ${formatId(candTotal)} sekaligus mendapatkan ${name}.`,
          };
        }
      }
    }
  }

  if (!bestCopy && !bestAddon) return undefined;

  return {
    isOdd,
    copies: bestCopy,
    addon: bestAddon,
  };
}
