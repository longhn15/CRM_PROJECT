import React, { useState, useEffect } from 'react';
import Modal from '../../../components/common/Modal';
import { 
  useCategorySearch, 
  useCreateCategory, 
  useUpdateCategory 
} from '../../../hooks/useCatalog';
import { Category, CreateCategoryRequest, UpdateCategoryRequest, CategoryListResponse } from '../../../types/catalog';

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: 'create' | 'edit';
  selectedCategory: Category | null;
}

export default function CategoryForm({
  isOpen,
  onClose,
  formMode,
  selectedCategory
}: CategoryFormProps) {
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();

  // Local Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'ACTIVE',
    parentId: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Sync state on open/change
  useEffect(() => {
    if (isOpen) {
      if (formMode === 'edit' && selectedCategory) {
        setFormData({
          code: selectedCategory.code,
          name: selectedCategory.name,
          description: selectedCategory.description || '',
          status: selectedCategory.status,
          parentId: selectedCategory.parentId || '',
        });
      } else {
        setFormData({
          code: '',
          name: '',
          description: '',
          status: 'ACTIVE',
          parentId: '',
        });
      }
      setFormErrors({});
    }
  }, [isOpen, formMode, selectedCategory]);

  // Fetch all active Categorys for tree selection (unpaginated/large size)
  const { data: allActiveCategorysData } = useCategorySearch({
    size: 1000,
    status: 'ACTIVE',
  }) as { data?: CategoryListResponse };

  const allActiveCategorys = (allActiveCategorysData?.content ?? []) as Category[];

  // Build tree options for Parent ID selection
  const buildTreeOptions = (categories: Category[], parentId: string | null = null, level: number = 0): { id: string, name: string, level: number }[] => {
    const result: { id: string, name: string, level: number }[] = [];
    const children = categories.filter(c => c.parentId === parentId || (parentId === null && !c.parentId));

    children.forEach(child => {
      result.push({ id: child.id, name: child.name, level });
      result.push(...buildTreeOptions(categories, child.id, level + 1));
    });

    return result;
  };

  const CategoryTreeOptions = buildTreeOptions(allActiveCategorys);

  const validateForm = (data: typeof formData, mode: 'create' | 'edit'): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (mode === 'create' && !data.code.trim()) errors.code = 'Mã danh mục bắt buộc';
    if (!data.name.trim()) errors.name = 'Tên danh mục bắt buộc';
    return errors;
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const unknownErrors: string[] = [];
    const knownFormKeys = new Set(['code', 'name', 'description', 'status', 'parentId']);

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

  const handleCreateCategory = async (shouldClose = true) => {
    setFormErrors({});
    const errors = validateForm(formData, 'create');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const createPayload: CreateCategoryRequest = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      status: formData.status,
      parentId: formData.parentId || undefined,
    };
    try {
      await createCategoryMutation.mutateAsync(createPayload);
      if (shouldClose) {
        onClose();
      } else {
        setFormData({
          code: '',
          name: '',
          description: '',
          status: 'ACTIVE',
          parentId: '',
        });
        setFormErrors({});
      }
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Tạo danh mục thất bại') });
      }
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedCategory) return;
    setFormErrors({});
    const errors = validateForm(formData, 'edit');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const updateData: UpdateCategoryRequest = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      status: formData.status,
      parentId: formData.parentId || undefined,
    };

    try {
      await updateCategoryMutation.mutateAsync({
        categoryId: selectedCategory.id,
        data: updateData,
      });
      onClose();
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Cập nhật danh mục thất bại') });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === 'create' ? 'Tạo danh mục mới' : 'Chỉnh sửa danh mục'}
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
            disabled={formMode === 'create' ? createCategoryMutation.isPending : updateCategoryMutation.isPending}
            onClick={formMode === 'create' ? () => handleCreateCategory(true) : handleUpdateCategory}
            type="button"
          >
            {formMode === 'create'
              ? (createCategoryMutation.isPending ? 'Đang tạo...' : 'Tạo danh mục')
              : (updateCategoryMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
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
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Mã danh mục <span className="text-error-brand">*</span></label>
            <input
              type="text"
              disabled={formMode === 'edit'}
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.code
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                } ${formMode === 'edit' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
              placeholder="Ví dụ: LAPTOP"
              value={formData.code}
              onChange={(e) => {
                setFormData({ ...formData, code: e.target.value.toUpperCase() });
                if (formErrors.code) setFormErrors({ ...formErrors, code: '' });
              }}
            />
            {formErrors.code && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.code}</p>}
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Tên danh mục <span className="text-error-brand">*</span></label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.name
                ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                }`}
              placeholder="Ví dụ: Máy tính xách tay"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
            />
            {formErrors.name && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.name}</p>}
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Mô tả</label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 text-sm transition-all outline-none resize-none"
              placeholder="Mô tả chi tiết về danh mục..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-[13px] font-bold text-slate-700 mb-2">Danh mục cha</label>
            <div className="relative">
              <select
                className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 transition-all duration-300 text-sm font-medium appearance-none"
                value={formData.parentId}
                onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
              >
                <option value="">-- Không có danh mục cha --</option>
                {CategoryTreeOptions.map(option => (
                  <option
                    key={option.id}
                    value={option.id}
                    disabled={formMode === 'edit' && option.id === selectedCategory?.id}
                  >
                    {'\u00A0'.repeat(option.level * 4)}{option.level > 0 ? '|_ ' : ''}{option.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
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
