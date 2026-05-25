import React from 'react';
import Modal from '../../../components/common/Modal';

type ProductConfirmDialogsProps = {
  showDeleteModal: boolean;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  deletePending: boolean;
  selectedProductName?: string | null;
  showRestoreModal: boolean;
  onCloseRestore: () => void;
  onConfirmRestore: () => void;
  restorePending: boolean;
};

const ProductConfirmDialogs: React.FC<ProductConfirmDialogsProps> = ({
  showDeleteModal,
  onCloseDelete,
  onConfirmDelete,
  deletePending,
  selectedProductName,
  showRestoreModal,
  onCloseRestore,
  onConfirmRestore,
  restorePending,
}) => {
  return (
    <>
      <Modal
        isOpen={showDeleteModal}
        onClose={onCloseDelete}
        title="Xác nhận xóa sản phẩm"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={onCloseDelete}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-error-brand shadow-lg shadow-error-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={onConfirmDelete}
              disabled={deletePending}
              type="button"
            >
              {deletePending ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600 mb-1">
                Bạn có chắc chắn muốn xóa sản phẩm <span className="font-bold text-slate-800">{selectedProductName}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showRestoreModal}
        onClose={onCloseRestore}
        title="Xác nhận khôi phục"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={onCloseRestore}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-success-brand shadow-lg shadow-success-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={onConfirmRestore}
              disabled={restorePending}
              type="button"
            >
              {restorePending ? 'Đang khôi phục...' : 'Khôi phục'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600">
                Bạn có muốn khôi phục sản phẩm <span className="font-bold text-slate-800">{selectedProductName}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProductConfirmDialogs;
