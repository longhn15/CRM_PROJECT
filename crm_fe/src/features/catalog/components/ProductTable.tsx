import React from "react";
import { Product } from "../../../types/catalog";
import ActionMenu from "../../../components/common/ActionMenu";
import { Eye, Edit2, Trash2, RotateCcw } from "lucide-react";

export default function ProductTable({
  products,
  isLoading,
  isFetching,
  onView,
  onEdit,
  onDelete,
  onRestore,
}: {
  products: Product[];
  isLoading: boolean;
  isFetching: boolean;
  onView: (p: Product) => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onRestore: (p: Product) => void;
}) {
  if (isLoading)
    return (
      <div className="flex justify-center items-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand" />
      </div>
    );

  return (
    <div className="overflow-x-auto pb-4">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/50">
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Ảnh
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Mã SP
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Tên sản phẩm
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Phân loại
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Mã vạch
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500 text-right">
              Giá bán
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500 text-right">
              Tồn kho
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
              Trạng thái
            </th>
            <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-slate-500">
              Hành động
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => {
            const coverImage =
              product.media && product.media.length > 0
                ? product.media[0].url
                : null;
            return (
              <tr
                key={product.id}
                className="transition-colors hover:bg-primary-brand/[0.02]"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      {" "}
                      <span className="material-symbols-outlined text-[20px]">
                        image
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 text-sm font-bold text-slate-700 whitespace-nowrap">
                  {product.code}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800">
                      {product.name}
                    </span>
                    <span className="text-xs text-slate-500 line-clamp-1 max-w-sm">
                      {product.description || "—"}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700">
                      {product.category?.name || "—"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {product.brand?.name ? `Hiệu: ${product.brand.name}` : ""}
                      {product.unit?.name
                        ? ` | Đơn vị: ${product.unit.name}`
                        : ""}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700 whitespace-nowrap">
                  {product.barcode || "—"}
                </td>
                <td className="px-6 py-4 text-sm font-bold text-slate-700 text-right whitespace-nowrap">
                  {product.sellingPrice ?? "—"}
                </td>
                <td className="px-6 py-4 text-sm font-bold text-slate-700 text-right whitespace-nowrap">
                  {typeof product.stockQuantity === "number"
                    ? product.stockQuantity
                    : "—"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest`}
                  >
                    {product.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <ActionMenu
                    data={product}
                    actions={
                      product.status === "DELETED" || !!product.deletedAt
                        ? [
                            {
                              label: "Khôi phục sản phẩm",
                              icon: <RotateCcw className="w-4 h-4" />,
                              onClick: () => onRestore(product),
                              color: "success",
                              requiredPermission: "PRODUCT:RESTORE",
                            },
                          ]
                        : [
                            {
                              label: "Xem chi tiết",
                              icon: <Eye className="w-4 h-4" />,
                              onClick: () => onView(product),
                              color: "default",
                              requiredPermission: "PRODUCT:READ",
                            },
                            {
                              label: "Chỉnh sửa sản phẩm",
                              icon: <Edit2 className="w-4 h-4" />,
                              onClick: () => onEdit(product),
                              color: "info",
                              requiredPermission: "PRODUCT:UPDATE",
                            },
                            {
                              label: "Xóa sản phẩm",
                              icon: <Trash2 className="w-4 h-4" />,
                              onClick: () => onDelete(product),
                              color: "error",
                              requiredPermission: "PRODUCT:DELETE",
                            },
                          ]
                    }
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
