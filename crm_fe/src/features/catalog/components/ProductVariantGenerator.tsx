import React, { useState, useEffect, useRef } from 'react';
import { useAttributeTypes, useCreateAttributeValues, useCreateBatchVariants, useProductDetail } from '../../../hooks/useCatalog';
import { Product, ProductAttributeValue } from '../../../types/catalog';
import { Trash2, Save, ChevronRight, Tags, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { mediaApi } from '../../../services/mediaApi';

interface ProductVariantGeneratorProps {
  product: Product;
  onSuccess: () => void;
  onCancel: () => void;
}

interface VariantRow {
  id: string;
  sku: string;
  name: string;
  barcode: string;
  isDefault: boolean;
  combination: { pavId: string; typeId: string; typeName: string; value: string }[];
  mediaList: { id: string; url: string }[];
}

export const ProductVariantGenerator: React.FC<ProductVariantGeneratorProps> = ({ product, onSuccess, onCancel }) => {
  const { data: attributeTypes = [] } = useAttributeTypes();
  const createAttributeValues = useCreateAttributeValues();
  const createBatchVariants = useCreateBatchVariants();
  const { data: refreshedProduct, refetch: refetchProduct } = useProductDetail(product.id);
  const currentProduct = refreshedProduct || product;

  // Step 1
  const [attributeValuesMap, setAttributeValuesMap] = useState<Record<string, string[]>>({});
  const [inputValue, setInputValue] = useState<Record<string, string>>({});
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (currentProduct?.attributeValues && currentProduct.attributeValues.length > 0) {
      const map: Record<string, string[]> = {};
      currentProduct.attributeValues.forEach((av) => {
        if (!map[av.attributeTypeId]) map[av.attributeTypeId] = [];
        if (!map[av.attributeTypeId].includes(av.value)) map[av.attributeTypeId].push(av.value);
      });
      setAttributeValuesMap(map);
    }
  }, [currentProduct?.id]);

  const handleAddValue = (typeId: string) => {
    const value = inputValue[typeId]?.trim();
    if (!value) return;
    const cur = attributeValuesMap[typeId] || [];
    if (cur.some(v => v.toLowerCase() === value.toLowerCase())) { toast.error('Giá trị đã tồn tại'); return; }
    setAttributeValuesMap({ ...attributeValuesMap, [typeId]: [...cur, value] });
    setInputValue({ ...inputValue, [typeId]: '' });
  };

  const handleRemoveValue = (typeId: string, val: string) => {
    setAttributeValuesMap({ ...attributeValuesMap, [typeId]: (attributeValuesMap[typeId] || []).filter(v => v !== val) });
  };

  const handleSaveAttributes = async () => {
    const requests: { attributeTypeId: string; value: string }[] = [];
    Object.entries(attributeValuesMap).forEach(([typeId, values]) => values.forEach(value => requests.push({ attributeTypeId: typeId, value })));
    if (requests.length === 0) { toast.error('Vui lòng thêm ít nhất 1 giá trị thuộc tính'); return; }
    try {
      await createAttributeValues.mutateAsync({ productId: product.id, data: requests });
      toast.success('Đã lưu thuộc tính!');
      await refetchProduct();
      setStep(2);
    } catch { }
  };

  // Step 2
  const dbAttributeValues: ProductAttributeValue[] = currentProduct?.attributeValues || [];
  const [variantRows, setVariantRows] = useState<VariantRow[]>([]);
  const [uploadingRowId, setUploadingRowId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleAddRow = () => {
    const newId = Math.random().toString(36).substring(7);
    setVariantRows([...variantRows, { id: newId, sku: `${product.code}-${variantRows.length + 1}`, name: '', barcode: '', isDefault: variantRows.length === 0, combination: [], mediaList: [] }]);
  };

  const handleRemoveRow = (id: string) => setVariantRows(rows => rows.filter(r => r.id !== id));

  const handleVariantChange = (id: string, field: 'sku' | 'barcode' | 'isDefault', value: any) => {
    setVariantRows(rows => {
      if (field === 'isDefault' && value === true) return rows.map(r => r.id === id ? { ...r, isDefault: true } : { ...r, isDefault: false });
      return rows.map(r => r.id === id ? { ...r, [field]: value } : r);
    });
  };

  const handleSelectAttributeForRow = (rowId: string, pav: ProductAttributeValue) => {
    setVariantRows(rows => rows.map(row => {
      if (row.id !== rowId) return row;
      if (row.combination.some(c => c.typeId === pav.attributeTypeId)) { toast.error(`"${pav.attributeTypeName}" đã có giá trị`); return row; }
      const newCombo = [...row.combination, { pavId: pav.id, typeId: pav.attributeTypeId, typeName: pav.attributeTypeName, value: pav.value }];
      const suffix = newCombo.map(c => c.value.toUpperCase().replace(/\s+/g, '')).join('-');
      return { ...row, combination: newCombo, name: newCombo.map(c => c.value).join(' / '), sku: `${product.code}-${suffix}` };
    }));
  };

  const handleRemoveAttributeFromRow = (rowId: string, typeId: string) => {
    setVariantRows(rows => rows.map(row => {
      if (row.id !== rowId) return row;
      const newCombo = row.combination.filter(c => c.typeId !== typeId);
      const suffix = newCombo.map(c => c.value.toUpperCase().replace(/\s+/g, '')).join('-');
      return { ...row, combination: newCombo, name: newCombo.map(c => c.value).join(' / '), sku: newCombo.length > 0 ? `${product.code}-${suffix}` : `${product.code}-${rowId.substring(0, 4)}` };
    }));
  };

  const handleAutoGenerate = () => {
    if (dbAttributeValues.length === 0) { toast.error('Chưa có thuộc tính nào trong DB'); return; }
    const grouped: Record<string, ProductAttributeValue[]> = {};
    dbAttributeValues.forEach(pav => { if (!grouped[pav.attributeTypeId]) grouped[pav.attributeTypeId] = []; grouped[pav.attributeTypeId].push(pav); });
    const groups = Object.values(grouped);
    const combinations: ProductAttributeValue[][] = [];
    const gen = (idx: number, cur: ProductAttributeValue[]) => { if (idx === groups.length) { combinations.push(cur); return; } for (const pav of groups[idx]) gen(idx + 1, [...cur, pav]); };
    gen(0, []);
    const existingSkus = new Set(variantRows.map(r => r.sku));
    const newRows: VariantRow[] = combinations.map((combo, i) => {
      const suffix = combo.map(c => c.value.toUpperCase().replace(/\s+/g, '')).join('-');
      return { id: Math.random().toString(36).substring(7), sku: `${product.code}-${suffix}`, name: combo.map(c => c.value).join(' / '), barcode: '', isDefault: variantRows.length === 0 && i === 0, combination: combo.map(c => ({ pavId: c.id, typeId: c.attributeTypeId, typeName: c.attributeTypeName, value: c.value })), mediaList: [] };
    }).filter(r => !existingSkus.has(r.sku));
    if (newRows.length === 0) { toast.error('Tất cả tổ hợp đã tồn tại'); return; }
    setVariantRows(prev => [...prev, ...newRows]);
    toast.success(`Đã tạo ${newRows.length} tổ hợp`);
  };

  const handleUploadMedia = async (rowId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const row = variantRows.find(r => r.id === rowId);
    if (!row) return;
    if (row.mediaList.length + files.length > 5) { toast.error('Tối đa 5 ảnh mỗi biến thể'); return; }
    setUploadingRowId(rowId);
    try {
      const uploaded: { id: string; url: string }[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name} vượt 5MB`); continue; }
        const res = await mediaApi.uploadFile(file);
        uploaded.push({ id: res.id, url: res.url });
      }
      setVariantRows(rows => rows.map(r => r.id === rowId ? { ...r, mediaList: [...r.mediaList, ...uploaded] } : r));
    } catch { toast.error('Lỗi tải ảnh'); } finally { setUploadingRowId(null); }
  };

  const handleRemoveMedia = (rowId: string, mediaId: string) => {
    setVariantRows(rows => rows.map(r => r.id === rowId ? { ...r, mediaList: r.mediaList.filter(m => m.id !== mediaId) } : r));
  };

  const handleSaveVariants = async () => {
    if (variantRows.length === 0) { toast.error('Vui lòng thêm ít nhất 1 biến thể'); return; }
    try {
      await createBatchVariants.mutateAsync({
        productId: product.id,
        data: variantRows.map(row => ({ sku: row.sku, name: row.name, barcode: row.barcode || undefined, isDefault: row.isDefault, attributeValueIds: row.combination.map(c => c.pavId).filter(Boolean), mediaIds: row.mediaList.map(m => m.id) })),
      });
      onSuccess();
    } catch { }
  };

  const groupedDbAttrs = dbAttributeValues.reduce<Record<string, ProductAttributeValue[]>>((acc, pav) => {
    if (!acc[pav.attributeTypeName]) acc[pav.attributeTypeName] = [];
    acc[pav.attributeTypeName].push(pav);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-3">
        <button onClick={() => setStep(1)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${step === 1 ? 'bg-primary-brand text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          <Tags className="w-4 h-4" /> Bước 1: Khai báo Thuộc tính
        </button>
        <ChevronRight className="w-4 h-4 text-slate-400" />
        <button onClick={() => dbAttributeValues.length > 0 ? setStep(2) : toast.error('Lưu thuộc tính trước ở Bước 1')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${step === 2 ? 'bg-primary-brand text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          <Layers className="w-4 h-4" /> Bước 2: Tạo Biến thể
        </button>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Khai báo giá trị Thuộc tính</h3>
            <p className="text-xs text-slate-500 mt-0.5">Nhập các giá trị cho từng loại, rồi bấm <strong>Lưu thuộc tính</strong>.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {attributeTypes.map((type) => {
              const values = attributeValuesMap[type.id] || [];
              return (
                <div key={type.id} className="flex flex-col gap-2 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{type.name}</span>
                  <div className="flex gap-2">
                    <input type="text" value={inputValue[type.id] || ''} onChange={e => setInputValue({ ...inputValue, [type.id]: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddValue(type.id); } }} placeholder={`Nhập ${type.name} rồi Enter...`} className="flex-1 h-9 px-3 rounded-lg border border-slate-300 focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand text-sm" />
                    <button onClick={() => handleAddValue(type.id)} className="h-9 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-semibold transition-colors">Thêm</button>
                  </div>
                  {values.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {values.map(val => (
                        <span key={val} className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-medium shadow-sm">
                          {val}<button onClick={() => handleRemoveValue(type.id, val)} className="text-slate-400 hover:text-red-500 text-base leading-none">&times;</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {dbAttributeValues.length > 0 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700">
              <strong>✓ Đã lưu trong DB:</strong>{' '}
              {Object.entries(groupedDbAttrs).map(([typeName, pavs]) => `${typeName}: ${pavs.map(p => p.value).join(', ')}`).join(' | ')}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button onClick={onCancel} className="px-5 py-2 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all">Hủy</button>
            <button onClick={handleSaveAttributes} disabled={createAttributeValues.isPending} className="px-6 py-2 rounded-xl font-bold text-white bg-primary-brand hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary-brand/20 disabled:opacity-50 text-sm flex items-center gap-2">
              {createAttributeValues.isPending ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Lưu thuộc tính & sang Bước 2
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-4">
          {/* DB attributes reference */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><Tags className="w-4 h-4 text-primary-brand" />Thuộc tính từ DB</h3>
              <button onClick={() => setStep(1)} className="text-xs text-slate-500 hover:text-primary-brand font-semibold">← Quay lại Bước 1</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {dbAttributeValues.length === 0
                ? <p className="text-sm text-slate-400">Chưa có thuộc tính nào. Quay lại Bước 1.</p>
                : dbAttributeValues.map(pav => (
                  <span key={pav.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium shadow-sm">
                    <span className="text-slate-400">{pav.attributeTypeName}:</span><span className="text-slate-800">{pav.value}</span>
                  </span>
                ))}
            </div>
          </div>

          {/* Variant Cards */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2"><Layers className="w-4 h-4 text-primary-brand" />Danh sách Biến thể ({variantRows.length})</h3>
              <div className="flex gap-2">
                <button onClick={handleAutoGenerate} className="px-3 py-1.5 text-xs font-bold rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 border border-violet-200 transition-all">✨ Tạo tất cả tổ hợp</button>
                <button onClick={handleAddRow} className="px-3 py-1.5 text-xs font-bold rounded-lg bg-primary-brand/10 text-primary-brand hover:bg-primary-brand/20 transition-all">+ Thêm dòng</button>
              </div>
            </div>

            {variantRows.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                <p>Chưa có biến thể nào</p>
                <p className="text-xs mt-1">Bấm "Tạo tất cả tổ hợp" hoặc "+ Thêm dòng" để bắt đầu</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {variantRows.map((row, index) => (
                  <div key={row.id} className="p-5 space-y-4 hover:bg-slate-50/30 transition-colors">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400">#{index + 1}</span>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={row.isDefault} onChange={e => handleVariantChange(row.id, 'isDefault', e.target.checked)} className="rounded accent-primary-brand" />
                          <span className="text-xs font-semibold text-slate-500">Mặc định</span>
                        </label>
                      </div>
                      <button onClick={() => handleRemoveRow(row.id)} className="text-slate-300 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-all"><Trash2 className="w-4 h-4" /></button>
                    </div>

                    {/* Attributes */}
                    <div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Thuộc tính</p>
                      <div className="flex flex-wrap gap-1.5 items-center">
                        {row.combination.map(c => (
                          <span key={c.typeId} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-primary-brand/10 border border-primary-brand/20 text-xs font-semibold text-primary-brand">
                            <span className="text-primary-brand/60">{c.typeName}:</span>{c.value}
                            <button onClick={() => handleRemoveAttributeFromRow(row.id, c.typeId)} className="ml-0.5 text-primary-brand/40 hover:text-red-500 text-base leading-none">&times;</button>
                          </span>
                        ))}
                        <select value="" onChange={e => { const pav = dbAttributeValues.find(p => p.id === e.target.value); if (pav) handleSelectAttributeForRow(row.id, pav); }} className="h-7 pl-2.5 pr-6 rounded-full border border-dashed border-slate-300 text-xs text-slate-500 bg-white hover:border-primary-brand focus:outline-none cursor-pointer">
                          <option value="">+ Thêm thuộc tính</option>
                          {Object.entries(groupedDbAttrs).map(([typeName, pavs]) => (
                            <optgroup key={typeName} label={typeName}>
                              {pavs.filter(pav => !row.combination.some(c => c.typeId === pav.attributeTypeId)).map(pav => (
                                <option key={pav.id} value={pav.id}>{pav.value}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* SKU + Barcode */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mã SKU <span className="text-red-500">*</span></p>
                        <input type="text" value={row.sku} onChange={e => handleVariantChange(row.id, 'sku', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand text-sm font-mono" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Barcode</p>
                        <input type="text" value={row.barcode} onChange={e => handleVariantChange(row.id, 'barcode', e.target.value)} placeholder="Để trống nếu không có" className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand text-sm font-mono" />
                      </div>
                    </div>

                    {/* Images — same as product */}
                    <div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Hình ảnh biến thể</p>
                      <div className="flex flex-wrap gap-4">
                        {row.mediaList.map((m, mIdx) => (
                          <div key={m.id} className="relative w-20 h-20 rounded-xl border border-slate-200 overflow-hidden group">
                            <img src={m.url} alt="variant" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button type="button" onClick={() => handleRemoveMedia(row.id, m.id)} className="text-white hover:text-red-400">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            {mIdx === 0 && <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] font-bold bg-black/60 text-white py-0.5">Thumbnail</span>}
                          </div>
                        ))}
                        {row.mediaList.length < 5 && (
                          <button type="button" onClick={() => fileInputRefs.current[row.id]?.click()} disabled={uploadingRowId === row.id} className="w-20 h-20 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-400 hover:bg-slate-50 hover:border-primary-brand hover:text-primary-brand transition-all disabled:opacity-50">
                            {uploadingRowId === row.id
                              ? <span className="w-5 h-5 border-2 border-slate-300 border-t-primary-brand rounded-full animate-spin" />
                              : <><span className="text-2xl leading-none">+</span><span className="text-[10px] font-semibold">Tải ảnh</span></>}
                          </button>
                        )}
                        <input type="file" multiple accept="image/jpeg,image/png,image/jpg" className="hidden" ref={el => { fileInputRefs.current[row.id] = el; }} onChange={e => handleUploadMedia(row.id, e.target.files)} />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">Tối đa 5 ảnh · JPEG, PNG dưới 5MB · Ảnh đầu tiên là thumbnail</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onCancel} className="px-5 py-2 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all">Hủy</button>
            <button onClick={handleSaveVariants} disabled={variantRows.length === 0 || createBatchVariants.isPending} className="px-6 py-2.5 rounded-xl font-bold text-white bg-primary-brand hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary-brand/20 disabled:opacity-50 text-sm flex items-center gap-2">
              {createBatchVariants.isPending && <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />}
              Tạo biến thể hàng loạt
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
