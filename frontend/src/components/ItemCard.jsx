import { memo } from 'react';
import { Archive, Clock, Edit3, MapPin, Trash2, User } from 'lucide-react';
import { formatDateTime } from '../utils/labUtils.js';

/**
 * Komponen kartu barang yang di-memoize dengan React.memo agar tidak
 * di-render ulang ketika state form atau input pencarian berubah.
 */
const ItemCard = memo(function ItemCard({ item, onEdit, onDelete, onPreview }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-stone-300">
      {item.evidenceImage ? (
        <button
          type="button"
          onClick={() => onPreview(item)}
          className="group relative h-44 w-full overflow-hidden border-b border-stone-100 bg-stone-100"
        >
          <img
            src={item.evidenceImage}
            alt={item.itemName}
            width={480}
            height={176}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute top-2.5 left-2.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-stone-900 shadow-xs">
            {item.storagePlace}
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-4 py-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-800">
            <Archive className="h-3.5 w-3.5 text-red-600" />
            {item.storagePlace}
          </span>
          <span className="text-[11px] text-stone-400">Tanpa foto</span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug text-stone-900">
            {item.itemName}
          </h3>
          <span className="shrink-0 rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
            {item.division}
          </span>
        </div>

        <p className="mb-3 rounded-lg bg-stone-50 px-3 py-2 text-xs leading-relaxed text-stone-600">
          {item.note}
        </p>

        <div className="mt-auto space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 shrink-0 text-stone-400" />
            <span className="truncate">
              <strong className="font-medium text-stone-800">{item.memberName}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-red-500" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-stone-400" />
            <span>{formatDateTime(item.storedAt)}</span>
          </div>
        </div>

        <div className="mt-3.5 flex gap-2 border-t border-stone-100 pt-3">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus
          </button>
        </div>
      </div>
    </article>
  );
});

export default ItemCard;
