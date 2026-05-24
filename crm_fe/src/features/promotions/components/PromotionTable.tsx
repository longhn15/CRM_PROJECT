import { Edit2, Trash2 } from 'lucide-react';
import { Promotion } from '../../../types/promotion';

interface PromotionTableProps {
  promotions: Promotion[];
  isLoading: boolean;
  onEdit: (promotion: Promotion) => void;
  onDelete: (promotion: Promotion) => void;
}

const formatCurrency = (value?: string) => {
  if (!value) return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(num);
};

const formatDateTime = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export default function PromotionTable({ promotions, isLoading, onEdit, onDelete }: PromotionTableProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Mã</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tên khuyến mãi</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Loại / Giá trị</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Đơn tối thiểu</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Bắt đầu</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Kết thúc</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Trạng thái</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Hành động</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {promotions.map((promotion) => (
            <tr key={promotion.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm font-semibold text-gray-700">{promotion.code}</td>
              <td className="px-4 py-3">
                <div className="text-sm font-medium text-gray-800">{promotion.name}</div>
                <div className="text-xs text-gray-500 line-clamp-1">{promotion.description || '—'}</div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                <div>{promotion.type === 'PERCENT' ? 'Theo %' : 'Cố định'}</div>
                <div className="text-xs text-gray-500">
                  {promotion.type === 'PERCENT' ? `${promotion.value}%` : formatCurrency(promotion.value)}
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(promotion.minOrderValue)}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{formatDateTime(promotion.startAt)}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{formatDateTime(promotion.endAt)}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    promotion.active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {promotion.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(promotion)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md text-blue-600 hover:bg-blue-50"
                    title="Sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(promotion)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md text-red-600 hover:bg-red-50"
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
