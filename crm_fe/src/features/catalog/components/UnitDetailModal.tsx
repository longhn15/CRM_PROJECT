import React from 'react';
import { FolderOpen } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { Unit } from '../../../types/catalog';

interface UnitDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUnit: Unit | null;
  getStatusLabel: (status: string) => string;
  getStatusBadgeColor: (status: string) => string;
}

export default function UnitDetailModal({
  isOpen,
  onClose,
  selectedUnit,
  getStatusLabel,
  getStatusBadgeColor
}: UnitDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thông tin chi tiết đơn vị tính"
      size="2xl"
      footer={
        <div className="flex justify-end w-full">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Đóng
          </button>
        </div>
      }
    >
      <div className="p-6 md:p-8">
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
          <div className="p-8 bg-slate-50/50 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <FolderOpen className="w-5 h-5 text-primary-brand" />
              <h3 className="text-lg font-bold text-slate-800 font-headline font-be-vietnam">Thông tin đơn vị tính</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Mã đơn vị tính</label>
                <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                  {selectedUnit?.code || '—'}
                </div>
              </div>
              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tên đơn vị tính</label>
                <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                  {selectedUnit?.name || '—'}
                </div>
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center">
                  {selectedUnit ? (
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(selectedUnit.status)}`}>
                      {getStatusLabel(selectedUnit.status)}
                    </span>
                  ) : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
