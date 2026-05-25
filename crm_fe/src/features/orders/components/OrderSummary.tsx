import React from 'react';

interface OrderSummaryProps {
  subtotalAmount?: string;
  discountAmount?: string;
  totalAmount?: string;
  promotionCode?: string;
  validationMessage?: string;
}

const formatMoney = (value?: string) => {
  if (!value) return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(num);
};

const OrderSummary: React.FC<OrderSummaryProps> = ({
  subtotalAmount,
  discountAmount,
  totalAmount,
  promotionCode,
  validationMessage,
}) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Tạm tính</span>
        <span className="font-semibold text-gray-900">{formatMoney(subtotalAmount)}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Giảm giá</span>
        <span className="font-semibold text-gray-900">{formatMoney(discountAmount)}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Thành tiền</span>
        <span className="text-lg font-bold text-blue-700">{formatMoney(totalAmount)}</span>
      </div>
      {promotionCode && <p className="text-xs text-gray-500">Promotion: {promotionCode}</p>}
      {validationMessage && <p className="text-xs text-red-600">{validationMessage}</p>}
    </div>
  );
};

export default OrderSummary;
