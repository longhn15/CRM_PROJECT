import React from 'react';
import { Button, Modal } from '../../../components/common';
import { Customer } from '../../../types/customer';

type CustomerAddressDraft = {
  id: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  ward: string;
  district: string;
  province: string;
  isDefault: boolean;
};

type CustomerFormState = {
  fullName: string;
  phone: string;
  email: string;
  genderCode: string;
  dob: string;
  addresses: CustomerAddressDraft[];
};

type CustomerFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  mode: 'create' | 'edit';
  selectedCustomer: Customer | null;
  isLoadingEditCustomer: boolean;
  formData: CustomerFormState;
  formErrors: Record<string, string>;
  onUpdateField: (key: keyof CustomerFormState, value: string | CustomerAddressDraft[]) => void;
  onAddAddress: () => void;
  onRemoveAddress: (id: string) => void;
  onUpdateAddress: (id: string, key: keyof CustomerAddressDraft, value: string | boolean) => void;
  onSetDefaultAddress: (id: string) => void;
};

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mode,
  selectedCustomer,
  isLoadingEditCustomer,
  formData,
  formErrors,
  onUpdateField,
  onAddAddress,
  onRemoveAddress,
  onUpdateAddress,
  onSetDefaultAddress,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Tạo khách hàng' : 'Chỉnh sửa khách hàng'}
      size="xl"
      footer={
        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" variant="primary" onClick={onSubmit}>
            {mode === 'create' ? 'Tạo mới' : 'Lưu thay đổi'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {mode === 'edit' && isLoadingEditCustomer ? (
          <div className="text-sm text-on-surface/60">Đang tải chi tiết khách hàng...</div>
        ) : null}

        {selectedCustomer && mode === 'edit' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <input readOnly value={selectedCustomer.code ?? selectedCustomer.customerCode ?? ''} className="w-full px-3 py-2 border rounded-md bg-gray-50" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Họ tên</label>
          <input value={formData.fullName} onChange={(e) => onUpdateField('fullName', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
          {formErrors.fullName && <div className="text-sm text-red-600">{formErrors.fullName}</div>}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input value={formData.phone} onChange={(e) => onUpdateField('phone', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
            {formErrors.phone && <div className="text-sm text-red-600">{formErrors.phone}</div>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={formData.email} onChange={(e) => onUpdateField('email', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
            {formErrors.email && <div className="text-sm text-red-600">{formErrors.email}</div>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
            <select value={formData.genderCode} onChange={(e) => onUpdateField('genderCode', e.target.value)} className="w-full px-3 py-2 border rounded-md">
              <option value="">-- Chọn --</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="OTHER">Khác</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
          <input type="date" value={formData.dob} onChange={(e) => onUpdateField('dob', e.target.value)} className="w-44 px-3 py-2 border rounded-md" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold">Địa chỉ</h4>
            <Button type="button" variant="ghost" onClick={onAddAddress}>Thêm địa chỉ</Button>
          </div>

          {formData.addresses.length === 0 ? (
            <div className="text-sm text-gray-500">Chưa có địa chỉ</div>
          ) : (
            <div className="space-y-3">
              {formData.addresses.map((address) => (
                <div key={address.id} className="p-3 border rounded-md">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm text-gray-700">Người nhận</label>
                      <input value={address.recipientName} onChange={(e) => onUpdateAddress(address.id, 'recipientName', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700">SĐT</label>
                      <input value={address.phone} onChange={(e) => onUpdateAddress(address.id, 'phone', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                    </div>
                    <div className="flex items-end justify-end">
                      <Button type="button" variant="ghost" onClick={() => onRemoveAddress(address.id)}>Xóa</Button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <label className="block text-sm text-gray-700">Địa chỉ</label>
                    <input value={address.addressLine} onChange={(e) => onUpdateAddress(address.id, 'addressLine', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    <input value={address.ward} onChange={(e) => onUpdateAddress(address.id, 'ward', e.target.value)} placeholder="Phường/Xã" className="px-2 py-1 border rounded-md" />
                    <input value={address.district} onChange={(e) => onUpdateAddress(address.id, 'district', e.target.value)} placeholder="Quận/Huyện" className="px-2 py-1 border rounded-md" />
                    <input value={address.province} onChange={(e) => onUpdateAddress(address.id, 'province', e.target.value)} placeholder="Tỉnh/Thành phố" className="px-2 py-1 border rounded-md" />
                  </div>
                  <div className="mt-2">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="defaultAddress"
                        checked={address.isDefault}
                        onChange={() => onSetDefaultAddress(address.id)}
                      />
                      <span className="text-sm">Mặc định</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default CustomerFormModal;
