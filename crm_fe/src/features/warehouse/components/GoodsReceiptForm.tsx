import React, { useState, useEffect } from 'react';
import { 
  Store as StoreIcon, 
  ShoppingBag, 
  Search, 
  Boxes, 
  Trash2, 
  Calendar, 
  RefreshCw, 
  FileCheck2 
} from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../../components/common/Modal';
import { Store } from '../../../types/store';
import { PurchaseOrder } from '../../../types/procurement';
import { ReceiveItemRequest } from '../../../types/warehouse';
import { procurementApi } from '../../../services/procurementApi';

interface GoodsReceiptFormProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  receiptId: string;
  stores: Store[];
  getVariantName: (id: string) => string;
  onSubmit: (payload: {
    purchaseOrderId?: string;
    storeId: string;
    note?: string;
    items: ReceiveItemRequest[];
  }) => Promise<void>;
  
  // Edit pre-fills
  initialStoreId: string;
  initialPoId: string;
  initialNote: string;
  initialItems: ReceiveItemRequest[];
  initialSelectedPo: PurchaseOrder | null;
}

export default function GoodsReceiptForm({
  isOpen,
  onClose,
  isEdit,
  receiptId,
  stores,
  getVariantName,
  onSubmit,
  initialStoreId,
  initialPoId,
  initialNote,
  initialItems,
  initialSelectedPo
}: GoodsReceiptFormProps) {
  const [formStoreId, setFormStoreId] = useState<string>('');
  const [formPoId, setFormPoId] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');
  const [formItems, setFormItems] = useState<ReceiveItemRequest[]>([]);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

  // Search PO state
  const [poSearchQuery, setPoSearchQuery] = useState<string>('');
  const [isPoDropdownOpen, setIsPoDropdownOpen] = useState<boolean>(false);
  const [filteredPOs, setFilteredPOs] = useState<PurchaseOrder[]>([]);
  const [poListLoading, setPoListLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Synchronize initial edit fields when opening modal
  useEffect(() => {
    if (isOpen) {
      setFormStoreId(initialStoreId || (stores.length > 0 ? stores[0].id : ''));
      setFormPoId(initialPoId || '');
      setFormNote(initialNote || '');
      setFormItems(initialItems || []);
      setSelectedPO(initialSelectedPo || null);
      setPoSearchQuery('');
      setIsPoDropdownOpen(false);
    }
  }, [isOpen, initialStoreId, initialPoId, initialNote, initialItems, initialSelectedPo, stores]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.po-dropdown-container')) {
        setIsPoDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced search PO on backend
  useEffect(() => {
    if (!isOpen || !formStoreId) {
      setFilteredPOs([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        setPoListLoading(true);
        const [orderedResponse, partiallyReceivedResponse] = await Promise.all([
          procurementApi.searchPurchaseOrders({
            storeId: formStoreId,
            keyword: poSearchQuery || undefined,
            status: 'ORDERED',
            size: 50
          }),
          procurementApi.searchPurchaseOrders({
            storeId: formStoreId,
            keyword: poSearchQuery || undefined,
            status: 'PARTIALLY_RECEIVED',
            size: 50
          })
        ]);

        const merged = [
          ...(orderedResponse?.content || []),
          ...(partiallyReceivedResponse?.content || [])
        ];

        setFilteredPOs(merged);
      } catch (err) {
        console.error('Error searching POs:', err);
      } finally {
        setPoListLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [formStoreId, poSearchQuery, isOpen]);

  const handleSelectPO = (poId: string) => {
    setFormPoId(poId);
    if (!poId) {
      setSelectedPO(null);
      setFormItems([]);
      return;
    }

    const selectedPo = filteredPOs.find(po => po.id === poId);
    if (selectedPo) {
      setSelectedPO(selectedPo);
      // Map PO items to Goods Receipt receive requests
      const items: ReceiveItemRequest[] = selectedPo.items.map(item => {
        const remainingQty = Math.max(0, item.orderedQty - item.receivedQty);
        return {
          variantId: item.variantId,
          purchaseOrderItemId: item.id,
          batchCode: '', // Leave empty for lot tracking
          expiryDate: '', // Leave empty for picker
          actualQty: remainingQty, // Default to remaining ordered qty
          unitCost: item.unitCost
        };
      });
      setFormItems(items);
    }
  };

  const handleItemFieldChange = (index: number, field: keyof ReceiveItemRequest, value: any) => {
    const updated = [...formItems];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setFormItems(updated);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStoreId) {
      toast.error('Vui lòng chọn cửa hàng nhập kho!');
      return;
    }
    if (formItems.length === 0) {
      toast.error('Phiếu nhập kho phải có ít nhất 1 mặt hàng!');
      return;
    }

    // Basic batch verification
    const missingBatch = formItems.some(item => !item.batchCode.trim());
    if (missingBatch) {
      toast.error('Vui lòng điền mã số lô (Batch Code) cho tất cả mặt hàng để quản lý kho!');
      return;
    }

    const invalidQty = formItems.some(item => {
      const q = Number(item.actualQty);
      return isNaN(q) || q <= 0;
    });
    if (invalidQty) {
      toast.error('Số lượng thực nhận phải lớn hơn 0!');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        purchaseOrderId: formPoId || undefined,
        storeId: formStoreId,
        note: formNote || undefined,
        items: formItems.map(item => ({
          ...item,
          actualQty: Number(item.actualQty) || 0
        }))
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Cập Nhật Bản Nháp Phiếu Nhập Kho" : "Lập Phiếu Nhập Kho Mới"}
      size="3xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-all border border-slate-200 active:scale-[0.98] cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={submitting}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg hover:shadow-blue-500/10 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
            {isEdit ? "Cập Nhật Bản Nháp" : "Lưu Phiếu Nháp"}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Descriptive Banner */}
        <div className="-mx-6 -mt-4 mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 text-slate-700 text-xs">
          {isEdit 
            ? "Chỉnh sửa thông tin thực tế của lô hàng cần nhập kho để cập nhật dữ liệu nháp." 
            : "Điền đầy đủ thông tin thực tế của lô hàng cần nhập kho để cập nhật dữ liệu tồn kho."
          }
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Store Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Cửa hàng tiếp nhận *</label>
              <div className="flex items-center border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 rounded-xl px-3 py-2.5 shadow-sm bg-white transition-all">
                <StoreIcon className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
                <select
                  value={formStoreId}
                  onChange={(e) => {
                    setFormStoreId(e.target.value);
                    setFormPoId('');
                    setFormItems([]);
                    setPoSearchQuery('');
                  }}
                  className="w-full text-sm font-medium text-slate-700 bg-transparent border-0 focus:outline-none cursor-pointer outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                  required
                  disabled={isEdit}
                >
                  {stores.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Purchase Order Searchable Dropdown */}
            <div className="space-y-1.5 relative po-dropdown-container">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Chọn đơn PO tham chiếu (Nếu có)</label>
              <div 
                onClick={() => !isEdit && setIsPoDropdownOpen(!isPoDropdownOpen)}
                className={`flex items-center justify-between border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 rounded-xl px-3 py-2.5 shadow-sm bg-white transition-all cursor-pointer ${isEdit ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ShoppingBag className="w-5 h-5 text-slate-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-700 truncate">
                    {formPoId && selectedPO
                      ? `${selectedPO.code} (${selectedPO.supplierName})`
                      : "-- Phiếu nhập độc lập (Không qua PO) --"
                    }
                  </span>
                </div>
                <span className="text-slate-400 text-xs shrink-0 select-none ml-2">▼</span>
              </div>

              {isPoDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 shadow-xl rounded-xl z-50 overflow-hidden flex flex-col max-h-[300px]">
                  {/* Search Bar inside Dropdown */}
                  <div className="p-2 border-b border-slate-100 bg-slate-50 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      placeholder="Nhập mã PO hoặc tên nhà cung cấp..."
                      value={poSearchQuery}
                      onChange={(e) => setPoSearchQuery(e.target.value)}
                      className="w-full bg-transparent border-0 text-xs focus:outline-none placeholder:text-slate-400 font-medium"
                      autoFocus
                    />
                  </div>

                  {/* Dropdown Options */}
                  <div className="overflow-y-auto flex-1 py-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectPO('');
                        setIsPoDropdownOpen(false);
                        setPoSearchQuery('');
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 transition-colors ${!formPoId ? 'text-blue-600 bg-blue-50/50' : 'text-slate-700'}`}
                    >
                      -- Phiếu nhập độc lập (Không qua PO) --
                    </button>
                    {poListLoading ? (
                      <div className="p-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                        <span className="animate-spin text-blue-500">⏳</span> Đang tìm kiếm đơn PO...
                      </div>
                    ) : (
                      <>
                        {filteredPOs.map(po => (
                          <button
                            key={po.id}
                            type="button"
                            onClick={() => {
                              handleSelectPO(po.id);
                              setIsPoDropdownOpen(false);
                              setPoSearchQuery('');
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 border-t border-slate-50 transition-colors flex items-center justify-between ${formPoId === po.id ? 'text-blue-600 bg-blue-50/50' : 'text-slate-700'}`}
                          >
                            <span className="truncate">{po.code} ({po.supplierName})</span>
                            <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded font-mono shrink-0 ml-2">
                              PO cửa hàng
                            </span>
                          </button>
                        ))}
                        {filteredPOs.length === 0 && (
                          <div className="p-4 text-center text-xs text-slate-400 italic">
                            Không tìm thấy PO khớp từ khóa.
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Ghi chú phiếu nhập</label>
            <textarea
              value={formNote}
              onChange={(e) => setFormNote(e.target.value)}
              placeholder="Ghi chú chi tiết hoặc lý do nhập kho..."
              rows={2}
              className="w-full border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-3 text-sm shadow-sm outline-none transition-all resize-none font-medium text-slate-750"
            />
          </div>

          {/* Items List */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Boxes className="w-5 h-5 text-blue-600 shrink-0" />
              <span>Chi Tiết Danh Sách Hàng Hóa Thực Nhận</span>
            </h4>

            {formItems.length === 0 ? (
              <div className="text-center text-slate-400 py-12 px-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2">
                <ShoppingBag className="w-10 h-10 text-slate-300" />
                <p className="text-sm font-medium">Vui lòng chọn một đơn mua hàng PO tham chiếu ở trên để tự động nạp danh mục sản phẩm tiếp nhận.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {formItems.map((item, index) => (
                  <div key={index} className="border border-slate-200 rounded-xl p-5 hover:shadow-sm transition-all duration-200 bg-slate-50/50 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <span className="font-bold text-slate-800 text-sm md:text-base">{getVariantName(item.variantId)}</span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200/50 font-mono">
                          Đơn giá vốn: {item.unitCost.toLocaleString('vi-VN')} VND
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = [...formItems];
                            newItems.splice(index, 1);
                            setFormItems(newItems);
                            toast.success('Đã loại bỏ sản phẩm khỏi danh sách nhập kho thực tế');
                          }}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Loại bỏ sản phẩm khỏi danh sách nhập thực tế"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Batch Code */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Mã số lô hàng (Batch) *</label>
                        <input
                          type="text"
                          value={item.batchCode}
                          onChange={(e) => handleItemFieldChange(index, 'batchCode', e.target.value)}
                          placeholder="Ví dụ: LO12_2026"
                          className="w-full border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2.5 text-sm outline-none bg-white shadow-sm transition-all"
                          required
                        />
                      </div>

                      {/* Expiry Date */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ngày hết hạn (Nếu có)</label>
                        <div className="flex items-center border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 rounded-xl px-3 py-2 shadow-sm bg-white transition-all">
                          <Calendar className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                          <input
                            type="date"
                            value={item.expiryDate || ''}
                            onChange={(e) => handleItemFieldChange(index, 'expiryDate', e.target.value || undefined)}
                            className="w-full text-sm font-medium text-slate-700 bg-transparent border-0 focus:outline-none outline-none cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Actual Qty */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Số lượng thực nhận *</label>
                        <input
                          type="number"
                          value={item.actualQty}
                          onChange={(e) => {
                            const val = e.target.value;
                            handleItemFieldChange(index, 'actualQty', val === '' ? '' : parseInt(val) || 0);
                          }}
                          min={1}
                          className="w-full border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3 py-2 text-sm outline-none bg-white shadow-sm font-bold text-slate-800 transition-all"
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>
    </Modal>
  );
}
