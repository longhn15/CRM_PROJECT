import React, { useState, useEffect } from 'react';
import Modal from '../../../components/common/Modal';
import { useCreateAttributeType, useUpdateAttributeType } from '../../../hooks/useCatalog';

interface AttributeType {
  id: string;
  name: string;
  code: string;
  createdAt?: string;
}

interface AttributeTypeFormProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: 'create' | 'edit';
  selectedAttributeType: AttributeType | null;
}

export default function AttributeTypeForm({
  isOpen,
  onClose,
  formMode,
  selectedAttributeType
}: AttributeTypeFormProps) {
  const createMutation = useCreateAttributeType();
  const updateMutation = useUpdateAttributeType();

  const [formData, setFormData] = useState({
    code: '',
    name: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (formMode === 'edit' && selectedAttributeType) {
        setFormData({
          code: selectedAttributeType.code,
          name: selectedAttributeType.name,
        });
      } else {
        setFormData({
          code: '',
          name: '',
        });
      }
      setFormErrors({});
    }
  }, [isOpen, formMode, selectedAttributeType]);

  const validateForm = (data: typeof formData, mode: 'create' | 'edit'): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (!data.code.trim()) errors.code = 'Mã loại thuộc tính bắt buộc';
    if (!data.name.trim()) errors.name = 'Tên loại thuộc tính bắt buộc';
    return errors;
  };

  const handleCreate = async () => {
    setFormErrors({});
    const errors = validateForm(formData, 'create');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    try {
      await createMutation.mutateAsync({
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
      });
      onClose();
    } catch (error: any) {
      setFormErrors({ general: error.response?.data?.message || 'Tạo loại thuộc tính thất bại' });
    }
  };

  const handleUpdate = async () => {
    if (!selectedAttributeType) return;
    setFormErrors({});
    const errors = validateForm(formData, 'edit');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    try {
      await updateMutation.mutateAsync({
        id: selectedAttributeType.id,
        data: {
          code: formData.code.trim().toUpperCase(),
          name: formData.name.trim(),
        }
      });
      onClose();
    } catch (error: any) {
      setFormErrors({ general: error.response?.data?.message || 'Cập nhật loại thuộc tính thất bại' });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === 'create' ? 'Tạo loại thuộc tính mới' : 'Chỉnh sửa loại thuộc tính'}
      size="2xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all cursor-pointer"
            onClick={onClose}
            type="button"
          >
            Hủy
          </button>
          <button
            className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            disabled={formMode === 'create' ? createMutation.isPending : updateMutation.isPending}
            onClick={formMode === 'create' ? handleCreate : handleUpdate}
            type="button"
          >
            {formMode === 'create'
              ? (createMutation.isPending ? 'Đang tạo...' : 'Tạo thuộc tính')
              : (updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
          </button>
        </div>
      }
    >
      <div className="p-6 md:p-8 space-y-6">
        {formErrors.general ? (
          <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>{formErrors.general}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Mã loại thuộc tính <span className="text-error-brand">*</span></label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.code
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                }`}
              placeholder="Ví dụ: COLOR"
              value={formData.code}
              onChange={(e) => {
                setFormData({ ...formData, code: e.target.value });
                if (formErrors.code) setFormErrors({ ...formErrors, code: '' });
              }}
            />
            {formErrors.code && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.code}</p>}
          </div>

          <div>
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Tên loại thuộc tính <span className="text-error-brand">*</span></label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.name
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                }`}
              placeholder="Ví dụ: Màu sắc"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
            />
            {formErrors.name && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.name}</p>}
          </div>
        </div>
      </div>
    </Modal>
  );
}
