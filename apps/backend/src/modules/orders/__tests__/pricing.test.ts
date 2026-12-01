import { describe, expect, it } from 'bun:test';
import { calculatePrice, BASE_PRICE, ADDON_PRICES } from '../pricing';

describe('Pricing Engine', () => {
  it('calculates baseline package correctly (100 hal, 5 eks, A5, no addons)', () => {
    const result = calculatePrice({
      pages: 100,
      copies: 5,
      bookSize: 'A5',
      addons: [],
    });

    expect(result.totalPrice).toBe(BASE_PRICE);
    expect(result.totalPrice).toBe(150_000);
    expect(result.extraCopies).toBe(0);
    expect(result.extraPages).toBe(0);
    expect(result.sizeCost).toBe(0);
    expect(result.addonsCost).toBe(0);
    expect(result.pricePerBook).toBe(30_000);
  });

  it('calculates extra copies, pages, and BW quantity discount tier (>= 50 copies)', () => {
    const result45 = calculatePrice({
      pages: 100,
      copies: 45,
      bookSize: 'A5',
      addons: [],
    });
    expect(result45.totalPrice).toBe(1_350_000); // 45 * 100 * 300

    const result50 = calculatePrice({
      pages: 100,
      copies: 50,
      bookSize: 'A5',
      addons: [],
    });
    expect(result50.totalPrice).toBe(1_000_000); // 50 * 100 * 200 (diskon >= 50 eks)

    const result60 = calculatePrice({
      pages: 100,
      copies: 60,
      bookSize: 'A5',
      addons: [],
    });
    expect(result60.totalPrice).toBe(1_200_000); // 60 * 100 * 200

    const result = calculatePrice({
      pages: 120,
      copies: 10,
      bookSize: 'A5',
      addons: ['ISBN Resmi'],
    });

    expect(result.addonsCost).toBe(75_000);
    expect(result.totalPrice).toBe(435_000); // 10 * 120 * 300 + 75.000
  });

  it('calculates book size rates correctly (Unesco is in base package, B5 uses B5 rate)', () => {
    const unescoResult = calculatePrice({
      pages: 100,
      copies: 5,
      bookSize: 'Unesco',
      addons: [],
    });
    expect(unescoResult.totalPrice).toBe(150_000);
    expect(unescoResult.originalPrice).toBe(450_000);

    const b5Result = calculatePrice({
      pages: 100,
      copies: 10,
      bookSize: 'B5',
      addons: [],
    });
    expect(b5Result.totalPrice).toBe(550_000); // 10 * 100 * 550
  });

  it('calculates official Novella add-ons (E-Sertifikat, Ebook, Revisi, Dummy)', () => {
    expect(ADDON_PRICES['E-Sertifikat Penulis']).toBe(10_000);
    expect(ADDON_PRICES['File Ebook Tanpa Watermark']).toBe(250_000);
    expect(ADDON_PRICES['Cetak 2 Dummy']).toBe(200_000);
    expect(ADDON_PRICES['Video Promosi']).toBe(250_000);

    const result = calculatePrice({
      pages: 100,
      copies: 5,
      bookSize: 'A5',
      addons: ['E-Sertifikat Penulis', 'Cetak 2 Dummy'],
    });

    expect(result.addonsCost).toBe(10_000 + 200_000);
    expect(result.totalPrice).toBe(150_000 + 210_000);
  });

  it('suggests copy increment or addons to round odd prices (e.g. 150 hal, 5 eks = Rp 225.000)', () => {
    // 150 pages, 5 copies, A5 BW Soft Cover -> 5 * 150 * 300 = Rp 225.000
    const oddResult = calculatePrice({
      pages: 150,
      copies: 5,
      bookSize: 'A5',
      addons: [],
    });

    expect(oddResult.totalPrice).toBe(225_000);
    expect(oddResult.pricePerBook).toBe(45_000);
    expect(oddResult.suggestions).toBeDefined();
    expect(oddResult.suggestions?.isOdd).toBe(true);
    expect(oddResult.suggestions?.copies).toBeDefined();
    expect(oddResult.suggestions?.copies?.targetCopies).toBe(50);
    expect(oddResult.suggestions?.copies?.newTotal).toBe(1_500_000);
    expect(oddResult.suggestions?.copies?.diff).toBe(1_275_000);
    expect(oddResult.suggestions?.copies?.addedCopies).toBe(45);
    expect(oddResult.suggestions?.copies?.newPricePerBook).toBe(30_000);
    expect(oddResult.suggestions?.addon).toBeDefined();
    expect(oddResult.suggestions?.addon?.addonName).toBe('Pembatas Buku Custom');
    expect(oddResult.suggestions?.addon?.newTotal).toBe(250_000);

    // Even price case: 100 pages, 5 copies -> 150.000 (no suggestions needed)
    const evenResult = calculatePrice({
      pages: 100,
      copies: 5,
      bookSize: 'A5',
      addons: [],
    });
    expect(evenResult.totalPrice).toBe(150_000);
    expect(evenResult.suggestions).toBeUndefined();
  });

  it('does not double-count extraCopies and extraPages breakdown and adds addons after BASE_PRICE floor', () => {
    // 150 pages, 10 copies, A5 BW Soft Cover -> total = 450.000
    // Breakdown: BASE_PRICE (150.000) + extraCopies (225.000) + extraPages (75.000) = 450.000
    const breakdown = calculatePrice({
      pages: 150,
      copies: 10,
      bookSize: 'A5',
      addons: [],
    });
    expect(breakdown.totalPrice).toBe(450_000);
    expect(breakdown.basePrice + breakdown.extraCopies + breakdown.extraPages).toBe(breakdown.totalPrice);

    // Sub-100 pages with addon: 50 pages, 5 copies + E-Sertifikat (10.000) -> 150.000 + 10.000 = 160.000
    const subBaseWithAddon = calculatePrice({
      pages: 50,
      copies: 5,
      bookSize: 'A5',
      addons: ['E-Sertifikat Penulis'],
    });
    expect(subBaseWithAddon.totalPrice).toBe(160_000);
  });

  it('applies Unesco Hard Cover rate (Rp 35.000/copy) instead of A5 rate (Rp 25.000/copy)', () => {
    // 100 pages, 5 copies, Unesco BW Hard Cover:
    // pageRate = 300 - 10 = 290; hardCoverRate = 35.000
    // costPerBook = (100 * 290) + 35.000 = 64.000
    // totalPrintCost = 5 * 64.000 = 320.000
    const unescoHc = calculatePrice({
      pages: 100,
      copies: 5,
      bookSize: 'Unesco',
      printType: 'BW',
      paperType: 'bp57',
      coverType: 'Hard Cover',
      addons: [],
    });
    expect(unescoHc.totalPrice).toBe(320_000);
  });

  it('suggests upgrading to 50 copies when BW tier discount makes it cheaper even on even prices', () => {
    // 45 copies, 100 pages, A5 BW bp57 -> 1.350.000 (even, but 50 copies = 1.000.000!)
    const res45 = calculatePrice({
      pages: 100,
      copies: 45,
      bookSize: 'A5',
      printType: 'BW',
      paperType: 'bp57',
      addons: [],
    });
    expect(res45.totalPrice).toBe(1_350_000);
    expect(res45.suggestions?.isOdd).toBe(false);
    expect(res45.suggestions?.copies?.targetCopies).toBe(50);
    expect(res45.suggestions?.copies?.newTotal).toBe(1_000_000);
    expect(res45.suggestions?.copies?.diff).toBe(-350_000);
    expect(res45.suggestions?.copies?.reason).toBe('tier_discount');
  });
});
