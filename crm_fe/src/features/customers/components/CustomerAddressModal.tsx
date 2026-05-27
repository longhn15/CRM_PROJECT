import React, { useState, useEffect } from 'react';
import Modal from '../../../components/common/Modal';
import { Button, EmptyState } from '../../../components/common';
import { MapPin, Phone, User as UserIcon, Plus, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { Customer, CustomerAddress } from '../../../types/customer';
import toast from 'react-hot-toast';

interface CustomerAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onSave: (updatedAddresses: CustomerAddress[]) => Promise<void>;
  isSaving: boolean;
}

export default function CustomerAddressModal({
  isOpen,
  onClose,
  customer,
  onSave,
  isSaving
}: CustomerAddressModalProps) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Address form states
  const [formFields, setFormFields] = useState({
    recipientName: '',
    phone: '',
    addressLine: '',
    ward: '',
    district: '',
    province: '',
    isDefault: false
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (customer && isOpen) {
      setAddresses(customer.addresses || []);
      setIsAdding(false);
      setEditingAddressId(null);
      resetForm();
    }
  }, [customer, isOpen]);

  const resetForm = () => {
    setFormFields({
      recipientName: customer?.fullName || '',
      phone: customer?.phone || customer?.phoneNumber || '',
      addressLine: '',
      ward: '',
      district: '',
      province: '',
      isDefault: false
    });
    setFormErrors({});
  };

  const handleStartAdd = () => {
    resetForm();
    setEditingAddressId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (addr: CustomerAddress) => {
    setFormFields({
      recipientName: addr.recipientName || '',
      phone: addr.phone || '',
      addressLine: addr.addressLine || '',
      ward: addr.ward || '',
      district: addr.district || '',
      province: addr.province || '',
      isDefault: !!addr.isDefault
    });
    setFormErrors({});
    setEditingAddressId(addr.id);
    setIsAdding(true);
  };

  const handleCancelForm = () => {
    setIsAdding(false);
    setEditingAddressId(null);
    resetForm();
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formFields.recipientName.trim()) errors.recipientName = 'Họ tên người nhận bắt buộc';
    if (!formFields.phone.trim()) {
      errors.phone = 'Số điện thoại bắt buộc';
    } else if (!/^(0|\+84|84)[0-9]{9,10}$/.test(formFields.phone.trim())) {
      errors.phone = 'Số điện thoại không hợp lệ';
    }
    if (!formFields.addressLine.trim()) errors.addressLine = 'Địa chỉ chi tiết bắt buộc';
    return errors;
  };

  const handleAddOrUpdateAddress = () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    let updatedList = [...addresses];

    const newAddressItem: CustomerAddress = {
      id: editingAddressId || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      customerId: customer?.id || '',
      recipientName: formFields.recipientName.trim(),
      phone: formFields.phone.trim(),
      addressLine: formFields.addressLine.trim(),
      ward: formFields.ward.trim() || undefined,
      district: formFields.district.trim() || undefined,
      province: formFields.province.trim() || undefined,
      isDefault: formFields.isDefault
    };

    if (newAddressItem.isDefault) {
      updatedList = updatedList.map(a => ({ ...a, isDefault: false }));
    }

    if (editingAddressId) {
      updatedList = updatedList.map(a => a.id === editingAddressId ? newAddressItem : a);
    } else {
      updatedList.push(newAddressItem);
    }

    // If there is only one address, make it default automatically
    if (updatedList.length === 1) {
      updatedList[0].isDefault = true;
    } else if (!updatedList.some(a => a.isDefault)) {
      // Ensure at least one default address exists
      updatedList[0].isDefault = true;
    }

    setAddresses(updatedList);
    setIsAdding(false);
    setEditingAddressId(null);
    resetForm();
    toast.success(editingAddressId ? 'Cập nhật địa chỉ tạm thời thành công' : 'Thêm địa chỉ tạm thời thành công');
  };

  const handleDeleteAddress = (id: string) => {
    let updatedList = addresses.filter(a => a.id !== id);
    if (updatedList.length > 0 && !updatedList.some(a => a.isDefault)) {
      updatedList[0].isDefault = true;
    }
    setAddresses(updatedList);
    toast.success('Đã xóa địa chỉ tạm thời');
  };

  const handleSetDefault = (id: string) => {
    const updatedList = addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    }));
    setAddresses(updatedList);
    toast.success('Đã thay đổi địa chỉ mặc định');
  };

  const handleSaveChanges = async () => {
    try {
      await onSave(addresses);
      onClose();
    } catch (err) {
      // handled by parent toast
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Danh sách nhận hàng — ${customer?.fullName || 'Khách hàng'}`}
      size="4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button type="button" variant="ghost" onClick={onClose}>
            Đóng
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSaveChanges}
            disabled={isSaving}
          >
            {isSaving ? 'Đang lưu...' : 'Lưu tất cả thay đổi'}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-primary-brand font-bold text-lg">
            <MapPin className="w-5 h-5" />
            <span>Danh mục sổ địa chỉ ({addresses.length})</span>
          </div>

          {!isAdding && (
            <Button
              type="button"
              variant="secondary"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleStartAdd}
            >
              Thêm địa chỉ mới
            </Button>
          )}
        </div>

        {isAdding && (
          <div className="p-6 border border-primary-brand/10 bg-primary-brand/[0.01] rounded-3xl space-y-4 animate-in slide-in-from-top duration-300">
            <h4 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
              <span className="material-symbols-outlined text-primary-brand text-lg">add_location_alt</span>
              {editingAddressId ? 'Chỉnh sửa địa chỉ' : 'Khai báo địa chỉ mới'}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                  Họ tên người nhận <span className="text-error-brand">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nguyễn Văn A"
                  className={`w-full bg-white border ${formErrors.recipientName ? 'border-error-brand/50' : 'border-slate-200'} rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none`}
                  value={formFields.recipientName}
                  onChange={(e) => setFormFields({ ...formFields, recipientName: e.target.value })}
                />
                {formErrors.recipientName && (
                  <p className="text-xs text-error-brand mt-1 ml-1 font-bold">{formErrors.recipientName}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                  Số điện thoại người nhận <span className="text-error-brand">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 0901234567"
                  className={`w-full bg-white border ${formErrors.phone ? 'border-error-brand/50' : 'border-slate-200'} rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none`}
                  value={formFields.phone}
                  onChange={(e) => setFormFields({ ...formFields, phone: e.target.value })}
                />
                {formErrors.phone && (
                  <p className="text-xs text-error-brand mt-1 ml-1 font-bold">{formErrors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Địa chỉ chi tiết (Số nhà, tên đường...) <span className="text-error-brand">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 123 Hùng Vương"
                className={`w-full bg-white border ${formErrors.addressLine ? 'border-error-brand/50' : 'border-slate-200'} rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none`}
                value={formFields.addressLine}
                onChange={(e) => setFormFields({ ...formFields, addressLine: e.target.value })}
              />
              {formErrors.addressLine && (
                <p className="text-xs text-error-brand mt-1 ml-1 font-bold">{formErrors.addressLine}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phường / Xã</label>
                <input
                  type="text"
                  placeholder="Phường Phú Hội"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none"
                  value={formFields.ward}
                  onChange={(e) => setFormFields({ ...formFields, ward: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Quận / Huyện</label>
                <input
                  type="text"
                  placeholder="Thành phố Huế"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none"
                  value={formFields.district}
                  onChange={(e) => setFormFields({ ...formFields, district: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tỉnh / Thành phố</label>
                <input
                  type="text"
                  placeholder="Thừa Thiên Huế"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none"
                  value={formFields.province}
                  onChange={(e) => setFormFields({ ...formFields, province: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-primary-brand focus:ring-primary-brand h-5 w-5 cursor-pointer"
                  checked={formFields.isDefault}
                  onChange={(e) => setFormFields({ ...formFields, isDefault: e.target.checked })}
                />
                <span className="text-sm font-bold text-slate-700">Đặt làm địa chỉ nhận hàng mặc định</span>
              </label>

              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={handleCancelForm}>Hủy</Button>
                <Button type="button" variant="primary" onClick={handleAddOrUpdateAddress}>
                  {editingAddressId ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {addresses.length === 0 ? (
          <EmptyState
            title="Chưa khai báo địa chỉ nào"
            description="Khách hàng này chưa có sổ địa chỉ nhận hàng. Vui lòng thêm địa chỉ nhận hàng để thực hiện các nghiệp vụ xuất nhập kho."
            action={
              <Button type="button" variant="primary" icon={<Plus className="w-4 h-4" />} onClick={handleStartAdd}>
                Thêm địa chỉ đầu tiên
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`rounded-2xl border p-5 transition-all flex flex-col justify-between ${
                  address.isDefault
                    ? 'border-primary-brand bg-primary-brand/[0.02] shadow-sm'
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="inline-flex items-center gap-2 text-sm font-black tracking-wider uppercase text-slate-400">
                      <MapPin className={`w-4 h-4 ${address.isDefault ? 'text-primary-brand animate-pulse' : 'text-slate-400'}`} />
                      Địa chỉ nhận hàng
                    </div>
                    {address.isDefault ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary-brand/10 text-primary-brand">
                        <CheckCircle2 className="w-3 h-3" />
                        Mặc định
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(address.id)}
                        className="text-xs font-bold text-primary-brand hover:underline cursor-pointer bg-transparent border-0"
                      >
                        Thiết lập mặc định
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5 text-sm text-slate-600">
                    <div className="flex items-start gap-2.5">
                      <UserIcon className="w-4 h-4 mt-0.5 text-slate-400" />
                      <span className="font-bold text-slate-800">{address.recipientName}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 mt-0.5 text-slate-400" />
                      <span className="font-medium">{address.phone}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 mt-0.5 text-slate-400" />
                      <div className="leading-relaxed">
                        <div className="font-medium text-slate-700">{address.addressLine}</div>
                        <div className="text-xs text-slate-400 mt-1 font-bold">
                          {[address.ward, address.district, address.province].filter(Boolean).join(', ') || 'Chưa có khu vực'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 mt-5 pt-3 border-t border-slate-50">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(address)}
                    className="p-2 rounded-lg text-slate-500 hover:text-primary-brand hover:bg-slate-50 transition-all cursor-pointer bg-transparent border-0"
                    title="Chỉnh sửa địa chỉ"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(address.id)}
                    className="p-2 rounded-lg text-slate-500 hover:text-error-brand hover:bg-error-brand/5 transition-all cursor-pointer bg-transparent border-0"
                    title="Xóa địa chỉ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
