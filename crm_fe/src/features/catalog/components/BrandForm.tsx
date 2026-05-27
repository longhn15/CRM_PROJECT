import React, { useState, useEffect } from 'react';
import Modal from '../../../components/common/Modal';
import { useCreateBrand, useUpdateBrand } from '../../../hooks/useCatalog';
import { Brand, CreateBrandRequest, UpdateBrandRequest } from '../../../types/catalog';

interface BrandFormProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: 'create' | 'edit';
  selectedBrand: Brand | null;
}

export default function BrandForm({
  isOpen,
  onClose,
  formMode,
  selectedBrand
}: BrandFormProps) {
  const createBrandMutation = useCreateBrand();
  const updateBrandMutation = useUpdateBrand();

  // Local Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    status: 'ACTIVE',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Sync state on open/change
  useEffect(() => {
    if (isOpen) {
      if (formMode === 'edit' && selectedBrand) {
        setFormData({
          code: selectedBrand.code,
          name: selectedBrand.name,
          status: selectedBrand.status,
        });
      } else {
        setFormData({
          code: '',
          name: '',
          status: 'ACTIVE',
        });
      }
      setFormErrors({});
    }
  }, [isOpen, formMode, selectedBrand]);

  const validateForm = (data: typeof formData, mode: 'create' | 'edit'): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (mode === 'create' && !data.code.trim()) errors.code = 'Mã thương hiệu bắt buộc';
    if (!data.name.trim()) errors.name = 'Tên thương hiệu bắt buộc';
    return errors;
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const unknownErrors: string[] = [];
    const knownFormKeys = new Set(['code', 'name', 'status']);

    Object.entries(backendErrors).forEach(([key, value]) => {
      if (knownFormKeys.has(key)) {
        mapped[key] = value;
      } else {
        unknownErrors.push(`${key}: ${value}`);
      }
    });

    if (unknownErrors.length > 0) {
      mapped.general = unknownErrors.join(' | ');
    }

    return mapped;
  };

  const getBackendErrorMessage = (error: any, fallback: string): string => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.data?.message ||
      error?.message ||
      fallback
    );
  };

  const handleCreateBrand = async (shouldClose = true) => {
    setFormErrors({});
    const errors = validateForm(formData, 'create');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const createPayload: CreateBrandRequest = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      status: formData.status,
    };
    try {
      await createBrandMutation.mutateAsync(createPayload);
      if (shouldClose) {
        onClose();
      } else {
        setFormData({
          code: '',
          name: '',
          status: 'ACTIVE',
        });
        setFormErrors({});
      }
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Tạo thương hiệu thất bại') });
      }
    }
  };

  const handleUpdateBrand = async () => {
    if (!selectedBrand) return;
    setFormErrors({});
    const errors = validateForm(formData, 'edit');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const updateData: UpdateBrandRequest = {
      name: formData.name.trim(),
      status: formData.status,
    };

    try {
      await updateBrandMutation.mutateAsync({
        brandId: selectedBrand.id,
        data: updateData,
      });
      onClose();
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Cập nhật thương hiệu thất bại') });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === 'create' ? 'Tạo thương hiệu mới' : 'Chỉnh sửa thương hiệu'}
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
            disabled={formMode === 'create' ? createBrandMutation.isPending : updateBrandMutation.isPending}
            onClick={formMode === 'create' ? () => handleCreateBrand(true) : handleUpdateBrand}
            type="button"
          >
            {formMode === 'create'
              ? (createBrandMutation.isPending ? 'Đang tạo...' : 'Tạo thương hiệu')
              : (updateBrandMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Mã thương hiệu <span className="text-error-brand">*</span></label>
            <input
              type="text"
              disabled={formMode === 'edit'}
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.code
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                } ${formMode === 'edit' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
              placeholder="Ví dụ: NIKE"
              value={formData.code}
              onChange={(e) => {
                setFormData({ ...formData, code: e.target.value.toUpperCase() });
                if (formErrors.code) setFormErrors({ ...formErrors, code: '' });
              }}
            />
            {formErrors.code && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.code}</p>}
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Tên thương hiệu <span className="text-error-brand">*</span></label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.name
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                }`}
              placeholder="Ví dụ: Nike"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
            />
            {formErrors.name && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.name}</p>}
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Trạng thái</label>
            <div className="relative">
              <select
                className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 transition-all duration-300 text-sm font-medium appearance-none"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
