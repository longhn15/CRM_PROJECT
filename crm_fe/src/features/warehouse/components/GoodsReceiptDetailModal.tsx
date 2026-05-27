import React from 'react';
import { 
  CheckCircle, 
  Clock, 
  Store as StoreIcon, 
  User, 
  CalendarCheck, 
  Boxes 
} from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { GoodsReceipt } from '../../../types/warehouse';

interface GoodsReceiptDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: GoodsReceipt | null;
  getStoreName: (id: string) => string;
  getVariantName: (id: string) => string;
  getVariantUnit: (id: string) => string;
  onConfirmReceipt?: (id: string) => void;
}

export default function GoodsReceiptDetailModal({
  isOpen,
  onClose,
  receipt,
  getStoreName,
  getVariantName,
  getVariantUnit,
  onConfirmReceipt
}: GoodsReceiptDetailModalProps) {
  if (!receipt) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi Tiết Giao Dịch Kho: ${receipt.code}`}
      size="2xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-all border border-slate-200 active:scale-[0.98]"
          >
            Đóng
          </button>
          {receipt.status === 'DRAFT' && onConfirmReceipt && (
            <button
              onClick={() => onConfirmReceipt(receipt.id)}
              className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              Xác nhận nhập kho thực tế
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 rounded-xl p-5 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-slate-500">
              <StoreIcon className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Cửa hàng lưu kho:</span>
              <strong className="text-slate-800 ml-auto md:ml-0">{getStoreName(receipt.storeId)}</strong>
            </div>
            <div className="flex items-center gap-2.5 text-slate-500">
              <User className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Nhân viên tiếp nhận:</span>
              <strong className="text-slate-800 ml-auto md:ml-0 font-mono text-xs break-all truncate max-w-[180px]" title={receipt.receivedBy}>
                {receipt.receivedBy || 'Hệ thống'}
              </strong>
            </div>
          </div>

          <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-200/60 pt-3 md:pt-0 md:pl-4">
            <div className="flex items-center gap-2.5 text-slate-500">
              <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Thời gian hoàn tất:</span>
              <strong className="text-slate-800 ml-auto md:ml-0">
                {receipt.receivedAt ? new Date(receipt.receivedAt).toLocaleString('vi-VN') : 'Bản nháp (Chưa nhận)'}
              </strong>
            </div>
            <div className="flex items-center gap-2.5 text-slate-500">
              <CalendarCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Tham chiếu PO:</span>
              <strong className="text-slate-800 ml-auto md:ml-0">
                {receipt.purchaseOrderId ? 'Đơn PO Liên kết' : 'Nhập kho độc lập'}
              </strong>
            </div>
          </div>
        </div>

        {/* Note */}
        {receipt.note && (
          <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 text-sm text-slate-700">
            <span className="font-bold text-blue-800 block mb-1">Ghi chú phiếu:</span>
            {receipt.note}
          </div>
        )}

        {/* Line items Table */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Boxes className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Danh Sách Chi Tiết Hàng Hóa Tiếp Nhận</span>
          </h4>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3 whitespace-nowrap">Tên Biến Thể Hàng Hóa</th>
                  <th className="px-4 py-3 whitespace-nowrap">Số Lô (Batch)</th>
                  <th className="px-4 py-3 whitespace-nowrap">Hạn Sử Dụng</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Giá Nhập</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">SL Thực Nhận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {receipt.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-800">{getVariantName(item.variantId)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{item.batchCode}</td>
                    <td className="px-4 py-3 font-medium text-slate-400">
                      {item.expiryDate ? item.expiryDate : 'Vô thời hạn'}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold font-mono text-slate-850">
                      {item.unitCost.toLocaleString('vi-VN')} VND
                    </td>
                    <td className="px-4 py-3 text-right font-black text-slate-900">
                      {item.actualQty} {getVariantUnit(item.variantId)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}
