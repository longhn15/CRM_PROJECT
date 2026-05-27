import React, { Fragment } from 'react';
import Modal from '../../../components/common/Modal';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../types/procurement';
import { ShoppingBag, Truck, Landmark, Calendar, Building, Info, FileText } from 'lucide-react';
import { formatDate } from '../../../utils/format';

interface PurchaseOrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseOrder: PurchaseOrder | null;
  onPlaceOrder?: (id: string) => void;
}

export default function PurchaseOrderDetailModal({
  isOpen,
  onClose,
  purchaseOrder,
  onPlaceOrder,
}: PurchaseOrderDetailModalProps) {
  if (!purchaseOrder) return null;

  const getStatusLabel = (status: PurchaseOrderStatus) => {
    switch (status) {
      case 'DRAFT': return 'Bản nháp';
      case 'ORDERED': return 'Đã đặt hàng';
      case 'PARTIALLY_RECEIVED': return 'Nhập kho một phần';
      case 'COMPLETED': return 'Hoàn tất';
      case 'CANCELLED': return 'Đã hủy';
      case 'RETURNED': return 'Đã trả hàng';
      default: return status;
    }
  };

  const getStatusBadgeColor = (status: PurchaseOrderStatus) => {
    switch (status) {
      case 'DRAFT': return 'bg-amber-50 text-amber-600 border border-amber-200/50';
      case 'ORDERED': return 'bg-sky-50 text-sky-600 border border-sky-200/50';
      case 'PARTIALLY_RECEIVED': return 'bg-indigo-50 text-indigo-600 border border-indigo-200/50';
      case 'COMPLETED': return 'bg-emerald-50 text-emerald-600 border border-emerald-200/50';
      case 'CANCELLED': return 'bg-rose-50 text-rose-500 border border-rose-200/50';
      default: return 'bg-slate-50 text-slate-500 border';
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const renderPoStepper = (status: string) => {
    const isCancelled = status === 'CANCELLED';
    const isReturned = status === 'RETURNED';

    const getStepStatus = (index: number) => {
      if (isCancelled) {
        if (index === 0) return 'completed';
        if (index === 1) return 'completed';
        if (index === 2) return 'cancelled';
        return 'disabled';
      }
      
      const statusOrder = ['DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'COMPLETED'];
      const currentIndex = statusOrder.indexOf(status);
      
      if (index < currentIndex) return 'completed';
      if (index === currentIndex) return 'active';
      return 'pending';
    };

    const renderedSteps = isCancelled 
      ? [
          { label: 'Soạn thảo', desc: 'Đã tạo bản nháp' },
          { label: 'Đặt hàng', desc: 'Đã đặt nhà cung cấp' },
          { label: 'Đã hủy', desc: 'Đơn hàng đã bị hủy' }
        ]
      : isReturned
      ? [
          { label: 'Soạn thảo', desc: 'Đã tạo bản nháp' },
          { label: 'Đặt hàng', desc: 'Đã nhận hàng' },
          { label: 'Đã hoàn trả', desc: 'Đã trả lại hàng' }
        ]
      : [
          { label: 'Soạn thảo', desc: 'Tạo bản nháp thành công' },
          { label: 'Chờ giao hàng', desc: 'Đang vận chuyển' },
          { label: 'Đang nhập kho', desc: 'Nhập kho một phần' },
          { label: 'Hoàn tất', desc: 'Nhập kho thành công' }
        ];

    return (
      <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100/80 flex flex-col items-start justify-center space-y-4">
        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tiến trình xử lý đơn hàng</h5>
        <div className="w-full flex items-center justify-between relative px-4 py-2">
          {renderedSteps.map((step, idx) => {
            const stepStatus = getStepStatus(idx);
            const showLine = idx < renderedSteps.length - 1;
            
            let circleBg = 'bg-slate-100 text-slate-400 border-slate-200';
            let titleColor = 'text-slate-400';
            let descColor = 'text-slate-400';

            if (stepStatus === 'completed') {
              circleBg = 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/10';
              titleColor = 'text-slate-800 font-extrabold';
              descColor = 'text-emerald-600';
            } else if (stepStatus === 'active') {
              circleBg = 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 animate-pulse';
              titleColor = 'text-blue-600 font-extrabold';
              descColor = 'text-slate-600';
            } else if (stepStatus === 'cancelled') {
              circleBg = 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/15';
              titleColor = 'text-rose-600 font-extrabold';
              descColor = 'text-rose-500';
            }

            return (
              <Fragment key={idx}>
                {/* Step Circle & Texts */}
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${circleBg} transition-all duration-300`}>
                    {stepStatus === 'completed' ? '✓' : stepStatus === 'cancelled' ? '✕' : idx + 1}
                  </div>
                  <p className={`text-xs mt-2.5 ${titleColor} transition-all`}>{step.label}</p>
                  <p className={`text-[10px] ${descColor} mt-0.5 max-w-[120px] leading-tight truncate`} title={step.desc}>{step.desc}</p>
                </div>

                {/* Line connector */}
                {showLine && (
                  <div className="flex-1 h-0.5 bg-slate-200 mx-2 relative -mt-6">
                    <div 
                      className={`absolute inset-0 transition-all duration-500 ${
                        stepStatus === 'completed' 
                          ? isCancelled && idx === 1 ? 'bg-rose-300' : 'bg-emerald-500' 
                          : 'bg-transparent'
                      }`} 
                    />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết đơn nhập hàng ${purchaseOrder.code}`}
      size="5xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          {purchaseOrder.status === 'DRAFT' && onPlaceOrder && (
            <button
              onClick={() => onPlaceOrder(purchaseOrder.id)}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white font-bold rounded-2xl text-sm transition-all cursor-pointer shadow-md shadow-emerald-500/10 flex items-center gap-1.5"
            >
              <Truck className="w-4 h-4" />
              Xác nhận đặt hàng (Gửi NCC)
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition-all cursor-pointer"
          >
            Đóng
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Visual Purchase Order Stepper Progress */}
        {renderPoStepper(purchaseOrder.status)}

        {/* Visual Header / Identities banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 bg-slate-50 p-5 rounded-2xl border border-slate-100">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-blue-500" /> Cửa hàng nhận
            </p>
            <p className="text-sm font-bold text-slate-800 mt-1">{purchaseOrder.storeName}</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Mã: {purchaseOrder.storeCode}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-indigo-500" /> Nhà cung cấp
            </p>
            <p className="text-sm font-bold text-slate-800 mt-1">{purchaseOrder.supplierName}</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Mã: {purchaseOrder.supplierCode}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400" /> Trạng thái đơn
            </p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${getStatusBadgeColor(purchaseOrder.status)}`}>
              {getStatusLabel(purchaseOrder.status)}
            </span>
          </div>
        </div>

        {/* Core Administrative Timelines */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-xs">
          <div>
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ngày đặt hàng</span>
            <span className="font-bold text-slate-700 block mt-1">{formatDate(purchaseOrder.orderDate)}</span>
          </div>
          <div>
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Dự kiến giao</span>
            <span className="font-bold text-slate-700 block mt-1">
              {purchaseOrder.expectedDeliveryDate ? formatDate(purchaseOrder.expectedDeliveryDate) : 'Không hẹn'}
            </span>
          </div>
          <div>
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Thực nhập kho</span>
            <span className="font-bold text-slate-700 block mt-1">
              {purchaseOrder.receivedAt ? formatDate(purchaseOrder.receivedAt) : 'Chưa nhập kho'}
            </span>
          </div>
          <div>
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Hạn thanh toán</span>
            <span className="font-bold text-slate-700 block mt-1">{purchaseOrder.paymentTermDays} ngày</span>
          </div>
        </div>

        {/* Items table */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            Mặt hàng nhập hàng ({purchaseOrder.items.length})
          </h4>
          <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                  <th className="p-4">Sản phẩm</th>
                  <th className="p-4 text-right">Đơn giá vốn</th>
                  <th className="p-4 text-center">Đặt mua</th>
                  <th className="p-4 text-center">Thực nhận</th>
                  <th className="p-4 text-right">C.Khấu</th>
                  <th className="p-4 text-right">Thuế VAT</th>
                  <th className="p-4 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs">
                {purchaseOrder.items.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50/20">
                    <td className="p-4">
                      <p className="font-bold text-slate-800">{it.variantNameSnapshot}</p>
                      <p className="font-mono text-[10px] text-slate-400 mt-0.5">{it.skuSnapshot}</p>
                    </td>
                    <td className="p-4 text-right font-semibold text-slate-700">{formatCurrency(it.unitCost)}</td>
                    <td className="p-4 text-center font-bold text-slate-800">{it.orderedQty} {it.unitName || 'cái'}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded font-black inline-flex items-center gap-1 ${
                        it.receivedQty > it.orderedQty 
                          ? 'bg-amber-50 text-amber-600 border border-amber-200/60 shadow-sm' 
                          : it.receivedQty === it.orderedQty 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                            : 'bg-slate-100 text-slate-600'
                      }`}>
                        {it.receivedQty} {it.unitName || 'cái'}
                        {it.receivedQty > it.orderedQty && (
                          <span className="text-[9px] font-bold text-amber-500 bg-amber-100/50 px-1 rounded">
                            (Dư +{it.receivedQty - it.orderedQty})
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="p-4 text-right font-medium text-slate-600">
                      {formatCurrency(it.discountAmount)} <span className="text-[10px] text-slate-400">({it.discountRate}%)</span>
                    </td>
                    <td className="p-4 text-right font-medium text-slate-600">
                      {formatCurrency(it.taxAmount)} <span className="text-[10px] text-slate-400">({it.taxRate}%)</span>
                    </td>
                    <td className="p-4 text-right font-black text-slate-800">{formatCurrency(it.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Note & Financial summaries */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" /> Ghi chú
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600 min-h-[90px] leading-relaxed">
              {purchaseOrder.note || <span className="italic text-slate-300">Không có ghi chú</span>}
            </div>
          </div>
          <div className="space-y-3 text-sm bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 rounded-2xl border border-slate-100 shadow-inner">
            <div className="flex justify-between text-slate-500">
              <span>Tổng tiền hàng gốc:</span>
              <span className="font-semibold">{formatCurrency(purchaseOrder.subtotalAmount)}</span>
            </div>
            <div className="flex justify-between text-rose-500 font-medium">
              <span>Chiết khấu tổng hợp:</span>
              <span>- {formatCurrency(purchaseOrder.discountAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Thuế VAT tích hợp:</span>
              <span className="font-semibold">+ {formatCurrency(purchaseOrder.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Phí giao hàng:</span>
              <span className="font-semibold">+ {formatCurrency(purchaseOrder.shippingFee)}</span>
            </div>
            <div className="h-px bg-slate-200/55 my-2" />
            <div className="flex justify-between text-lg font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              <span>CẦN THANH TOÁN:</span>
              <span>{formatCurrency(purchaseOrder.finalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
