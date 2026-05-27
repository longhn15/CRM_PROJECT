import React from 'react';

export interface ResourceFormData {
  moduleId: string;
  code: string;
  name: string;
}

interface ResourceFormProps {
  formData: ResourceFormData;
  onChange: (data: ResourceFormData) => void;
  errors: Partial<Record<keyof ResourceFormData, string>>;
  editingId: string | null;
  modules: any[];
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function ResourceForm({
  formData,
  onChange,
  errors,
  editingId,
  modules,
  onSubmit,
  onCancel,
  isSubmitting,
}: ResourceFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Module <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.moduleId}
          onChange={(e) => onChange({ ...formData, moduleId: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.moduleId ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">-- Chọn Module --</option>
          {modules.map((m: any) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.code})
            </option>
          ))}
        </select>
        {errors.moduleId && <p className="mt-1 text-xs text-red-500">{errors.moduleId}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Mã Resource (Code) <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.code}
          onChange={(e) => onChange({ ...formData, code: e.target.value })}
          disabled={!!editingId}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.code ? 'border-red-500' : 'border-gray-300'
          } ${editingId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          placeholder="VD: USER, ROLE, etc."
        />
        {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tên Resource <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Tên resource"
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      <div className="flex gap-3 justify-end pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting && (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          )}
          {editingId ? 'Cập nhật' : 'Tạo mới'}
        </button>
      </div>
    </form>
  );
}
