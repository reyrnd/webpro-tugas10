import { describe, expect, it } from 'vitest';
import {
  filterLabItems,
  formatDateTime,
  validateItemForm,
} from './labUtils.js';

describe('formatDateTime', () => {
  it('memformat ISO string tanggal yang valid ke format Indonesia (happy path)', () => {
    // Arrange
    const isoDate = '2026-11-25T06:30:00.000Z';

    // Act
    const result = formatDateTime(isoDate);

    // Assert
    expect(result).not.toBe('-');
    expect(result).toContain('2026');
    expect(result).toContain('Nov');
  });

  it('memformat objek Date yang valid tanpa error (happy path)', () => {
    // Arrange
    const dateObj = new Date(2026, 10, 25, 14, 15);

    // Act
    const result = formatDateTime(dateObj);

    // Assert
    expect(result).not.toBe('-');
    expect(result).toContain('25');
    expect(result).toContain('2026');
  });

  it('mengembalikan "-" untuk input null, undefined, atau string kosong (edge case)', () => {
    // Arrange
    const invalidInputs = [null, undefined, ''];

    // Act
    const results = invalidInputs.map((input) => formatDateTime(input));

    // Assert
    expect(results).toEqual(['-', '-', '-']);
  });

  it('mengembalikan "-" jika string tanggal tidak valid (invalid input)', () => {
    // Arrange
    const invalidDateString = 'bukan-tanggal-valid';

    // Act
    const result = formatDateTime(invalidDateString);

    // Assert
    expect(result).toBe('-');
  });
});

describe('validateItemForm', () => {
  it('mengembalikan valid: true untuk data form yang lengkap dan sesuai (happy path)', () => {
    // Arrange
    const validForm = {
      itemName: 'Baterai LiPo 4S 5200mAh',
      storagePlace: 'Lemari A — Rak 2',
      division: 'AUV',
      note: 'Sudah di-charge 80% di dalam safe bag merah.',
      location: 'Lab Robotik — Gedung Teknik',
    };

    // Act
    const result = validateItemForm(validForm);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('menolak field wajib yang hanya berisi spasi kosong (edge case)', () => {
    // Arrange
    const whitespaceForm = {
      itemName: '   ',
      storagePlace: 'Lemari A',
      division: 'ROV',
      note: '   ',
      location: 'Lab Robotik',
    };

    // Act
    const result = validateItemForm(whitespaceForm);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Nama barang wajib diisi');
    expect(result.errors).toContain('Catatan barang wajib diisi');
  });

  it('menolak divisi di luar AUV, ROV, KRSTI, KKI (invalid input)', () => {
    // Arrange
    const invalidDivisionForm = {
      itemName: 'Sensor IMU MPU6050',
      storagePlace: 'Laci Elektronik 1',
      division: 'HUMAS',
      note: 'Baru dikalibrasi.',
      location: 'Lab Robotik',
    };

    // Act
    const result = validateItemForm(invalidDivisionForm);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      'Divisi harus salah satu dari: AUV, ROV, KRSTI, KKI',
    );
  });

  it('menolak jika nama barang melebihi 120 karakter atau form null (edge case)', () => {
    // Arrange
    const tooLongForm = {
      itemName: 'A'.repeat(121),
      storagePlace: 'Lemari B',
      division: 'KKI',
      note: 'Barang uji coba.',
      location: 'Lab Robotik',
    };

    // Act
    const longResult = validateItemForm(tooLongForm);
    const nullResult = validateItemForm(null);

    // Assert
    expect(longResult.valid).toBe(false);
    expect(longResult.errors).toContain('Nama barang maksimal 120 karakter');
    expect(nullResult.valid).toBe(false);
    expect(nullResult.errors).toContain('Data form tidak valid');
  });
});

describe('filterLabItems', () => {
  const sampleItems = [
    {
      id: '1',
      itemName: 'Baterai LiPo 4S',
      storagePlace: 'Lemari A',
      memberName: 'Reynard',
      division: 'AUV',
      note: 'Safe bag merah',
    },
    {
      id: '2',
      itemName: 'Thruster T200',
      storagePlace: 'Rak B2',
      memberName: 'Budi',
      division: 'ROV',
      note: 'Kabel sudah disolder',
    },
    {
      id: '3',
      itemName: 'Servo Dynamixel AX-12A',
      storagePlace: 'Lemari C',
      memberName: 'Siti',
      division: 'KRSTI',
      note: 'Cadangan tangan robot',
    },
  ];

  it('memfilter barang berdasarkan divisi tertentu (happy path)', () => {
    // Arrange
    const filterOptions = { division: 'ROV', search: '' };

    // Act
    const result = filterLabItems(sampleItems, filterOptions);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].itemName).toBe('Thruster T200');
  });

  it('mencari barang secara case-insensitive di nama barang, lemari, anggota, dan note (happy path)', () => {
    // Arrange
    const filterOptions = { division: 'ALL', search: '  lemari a  ' };

    // Act
    const result = filterLabItems(sampleItems, filterOptions);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('mengembalikan array kosong jika tidak ada yang cocok dan tidak memutasi array asli (edge case)', () => {
    // Arrange
    const originalCopy = [...sampleItems];

    // Act
    const result = filterLabItems(sampleItems, {
      division: 'KKI',
      search: 'kamera',
    });

    // Assert
    expect(result).toEqual([]);
    expect(sampleItems).toEqual(originalCopy);
  });

  it('mengembalikan array kosong dengan aman jika input items bukan array (invalid input)', () => {
    // Arrange
    const invalidItems = null;

    // Act
    const result = filterLabItems(invalidItems, { division: 'AUV', search: 'a' });

    // Assert
    expect(result).toEqual([]);
  });
});
