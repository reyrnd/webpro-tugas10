export const DIVISIONS = ['AUV', 'ROV', 'KRSTI', 'KKI'];

export function formatDateTime(dateInput) {
  if (dateInput === null || dateInput === undefined || dateInput === '') {
    return '-';
  }

  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function validateItemForm(form) {
  const errors = [];

  if (!form || typeof form !== 'object') {
    return { valid: false, errors: ['Data form tidak valid'] };
  }

  const itemName = typeof form.itemName === 'string' ? form.itemName.trim() : '';
  const storagePlace =
    typeof form.storagePlace === 'string' ? form.storagePlace.trim() : '';
  const note = typeof form.note === 'string' ? form.note.trim() : '';
  const location = typeof form.location === 'string' ? form.location.trim() : '';
  const division = typeof form.division === 'string' ? form.division.trim() : '';

  if (!itemName) {
    errors.push('Nama barang wajib diisi');
  } else if (itemName.length > 120) {
    errors.push('Nama barang maksimal 120 karakter');
  }

  if (!storagePlace) {
    errors.push('Tempat penyimpanan wajib diisi');
  }

  if (!note) {
    errors.push('Catatan barang wajib diisi');
  }

  if (!location) {
    errors.push('Lokasi penyimpanan wajib diisi');
  }

  if (!DIVISIONS.includes(division)) {
    errors.push('Divisi harus salah satu dari: AUV, ROV, KRSTI, KKI');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function filterLabItems(items, { division = 'ALL', search = '' } = {}) {
  if (!Array.isArray(items)) {
    return [];
  }

  const normalizedDivision =
    typeof division === 'string' ? division.trim().toUpperCase() : 'ALL';
  const keyword = typeof search === 'string' ? search.trim().toLowerCase() : '';

  return items.filter((item) => {
    if (!item || typeof item !== 'object') return false;

    const matchDivision =
      normalizedDivision === 'ALL' ||
      (typeof item.division === 'string' &&
        item.division.toUpperCase() === normalizedDivision);

    if (!matchDivision) return false;
    if (!keyword) return true;

    const searchableFields = [
      item.itemName,
      item.storagePlace,
      item.memberName,
      item.note,
    ];

    return searchableFields.some(
      (field) =>
        typeof field === 'string' && field.toLowerCase().includes(keyword),
    );
  });
}
