import React, { useState, useEffect } from 'react';
import { History, RefreshCw, X, Store as StoreIcon, Calendar, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../../../components/common/Pagination';
import { Inventory, InventoryTransaction } from '../../../types/warehouse';
import { warehouseApi } from '../../../services/warehouseApi';

interface InventoryStockCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedInventory: Inventory | null;
  getStoreName: (storeId: string) => string;
}

export default function InventoryStockCardModal({
  isOpen,
  onClose,
  selectedInventory,
  getStoreName
}: InventoryStockCardModalProps) {
  // Local transaction and filtering state
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [loadingTx, setLoadingTx] = useState<boolean>(false);
  const [modalTxType, setModalTxType] = useState<string>('');
  const [modalStartDate, setModalStartDate] = useState<string>('');
  const [modalEndDate, setModalEndDate] = useState<string>('');
  const [modalPage, setModalPage] = useState<number>(1);
  const modalSize = 6;

  // Track drawer rendering state for transition animations
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      document.body.style.overflow = 'hidden';
    } else {
      const timer = setTimeout(() => setIsRendered(false), 300);
      document.body.style.overflow = 'unset';
      return () => clearTimeout(timer);
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && selectedInventory) {
      fetchModalTransactions();
    }
  }, [isOpen, selectedInventory, modalTxType, modalStartDate, modalEndDate]);

  const fetchModalTransactions = async () => {
    if (!selectedInventory) return;
    setLoadingTx(true);
    try {
      const response = await warehouseApi.getInventoryTransactions({ 
        storeId: selectedInventory.storeId, 
        variantId: selectedInventory.variantId,
        keyword: selectedInventory.batchCode,
        transactionType: modalTxType || undefined,
        startDate: modalStartDate || undefined,
        endDate: modalEndDate || undefined,
        size: 1000
      });
      const txList = response.content || [];
      // Filter dynamically to matches exact batch code for precision card tracing
      const exactTxs = txList.filter(tx => tx.batchCode === selectedInventory.batchCode);
      setTransactions(exactTxs);
      setModalPage(1);
    } catch (err) {
      console.error(err);
      toast.error('Lỗi khi tải thông tin sổ kho chi tiết');
    } finally {
      setLoadingTx(false);
    }
  };

  // Close drawer on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isRendered || !selectedInventory) return null;

  const modalTotalElements = transactions.length;
  const modalTotalPages = Math.ceil(modalTotalElements / modalSize);
  const paginatedModalData = transactions.slice((modalPage - 1) * modalSize, modalPage * modalSize);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-inter">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-over Panel: occupying exactly 2/3 of screen width (w-full md:w-[66.666%]) */}
      <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
        <div 
          className={`w-screen md:w-[66.666vw] max-w-full bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out transform ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header Panel */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight font-be-vietnam">
                  Thẻ Kho Chi Tiết
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Theo dõi lịch sử giao dịch của lô sản phẩm.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all active:scale-95 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Variant Snapshot Info Banner */}
            <div className="p-5 bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-2xl shadow-lg relative overflow-hidden">
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-900/30">
                  Biến thể sản phẩm
                </span>
                <h4 className="text-lg md:text-xl font-extrabold tracking-tight mt-1">
                  {selectedInventory.variantName || 'Sản phẩm không rõ'}
                </h4>
                <p className="text-xs text-slate-300 font-mono flex items-center gap-4 pt-1">
                  <span>Mã Lô: <strong>{selectedInventory.batchCode}</strong></span>
                  <span>SKU: <strong>{selectedInventory.sku || 'N/A'}</strong></span>
                </p>
              </div>
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
                <History className="w-40 h-40" />
              </div>
            </div>

            {/* Grid Snapshot info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
                <StoreIcon className="w-8 h-8 text-blue-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cửa hàng</span>
                  <span className="font-bold text-slate-700 text-sm">{getStoreName(selectedInventory.storeId)}</span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
                <Calendar className="w-8 h-8 text-indigo-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hạn sử dụng</span>
                  <span className="font-bold text-slate-700 text-sm">
                    {selectedInventory.expiryDate === '9999-12-31' ? 'Vô hạn sử dụng' : selectedInventory.expiryDate}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-3">
                <Layers className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tồn kho vật lý</span>
                  <span className="font-bold text-slate-700 text-sm">
                    {selectedInventory.onHandQty} {selectedInventory.unitName || 'Cái'}
                  </span>
                </div>
              </div>
            </div>

            {/* Transactions History Line */}
            <div className="space-y-4 border-t border-slate-100 pt-6">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Nhật Ký Nhập - Xuất Lịch Sử</span>
              </h4>

              {/* Dynamic Filters for Modal Transactions */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Transaction Type Select */}
                  <div className="relative">
                    <select
                      value={modalTxType}
                      onChange={(e) => setModalTxType(e.target.value)}
                      className="w-full pl-3 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-xs font-bold text-slate-700 cursor-pointer shadow-sm"
                    >
                      <option value="">Loại GD (Tất cả)</option>
                      <option value="PURCHASE_IN">Nhập mua hàng</option>
                      <option value="ADJUSTMENT">Điều chỉnh kho</option>
                      <option value="SALES_OUT">Bán hàng</option>
                    </select>
                  </div>

                  {/* Start Date */}
                  <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 mr-2 whitespace-nowrap">Từ:</span>
                    <input
                      type="date"
                      value={modalStartDate}
                      onChange={(e) => setModalStartDate(e.target.value)}
                      className="w-full text-xs font-bold text-slate-700 focus:outline-none cursor-pointer border-0 p-0"
                    />
                  </div>

                  {/* End Date */}
                  <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 mr-2 whitespace-nowrap">Đến:</span>
                    <input
                      type="date"
                      value={modalEndDate}
                      onChange={(e) => setModalEndDate(e.target.value)}
                      className="w-full text-xs font-bold text-slate-700 focus:outline-none cursor-pointer border-0 p-0"
                    />
                  </div>
                </div>

                {/* Reset Filters button inside modal */}
                {(modalTxType || modalStartDate || modalEndDate) && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setModalTxType('');
                        setModalStartDate('');
                        setModalEndDate('');
                      }}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Xóa bộ lọc
                    </button>
                  </div>
                )}
              </div>

              {loadingTx ? (
                <div className="py-20 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
                  <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                  <span className="text-sm font-semibold text-slate-600">Đang trích xuất sổ kho chi tiết...</span>
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center gap-2">
                  <History className="w-8 h-8 text-slate-300" />
                  <p className="text-sm font-medium">Chưa ghi nhận giao dịch nhập xuất nào cho lô hàng này.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {paginatedModalData.map((tx) => {
                    const isAddition = tx.qty > 0;
                    return (
                      <div 
                        key={tx.id} 
                        className="border border-slate-100 rounded-xl p-4 hover:shadow-md transition-all duration-200 bg-white flex items-center justify-between border-l-4 border-l-slate-200 hover:border-l-blue-500"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isAddition 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                                : 'bg-rose-50 text-rose-700 border-rose-200/50'
                            }`}>
                              {tx.transactionType === 'PURCHASE_IN' ? 'Nhập mua hàng' : tx.transactionType === 'ADJUSTMENT' ? 'Điều chỉnh kho' : 'Bán hàng'}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              Ref: {tx.refType} / {tx.refId.substring(0, 8)}...
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">
                            Người thực hiện: <span className="font-semibold text-slate-700">{tx.operatorId}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {new Date(tx.createdAt).toLocaleString('vi-VN')}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className={`text-lg font-black ${isAddition ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {isAddition ? `+${tx.qty}` : tx.qty}
                          </div>
                          <span className="text-[10px] text-slate-400">Đơn vị: {selectedInventory.unitName || 'Cái'}</span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Modal Local Pagination */}
                  <div className="pt-4 border-t border-slate-100 mt-6">
                    <Pagination
                      currentPage={modalPage}
                      pageSize={modalSize}
                      totalPage={modalTotalPages}
                      totalElements={modalTotalElements}
                      handlePagination={(p) => setModalPage(p)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
