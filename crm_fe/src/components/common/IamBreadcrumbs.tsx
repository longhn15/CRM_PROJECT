import { Link } from 'react-router-dom';

type BreadcrumbItem = {
  label: string;
  to?: string;
};

type IamBreadcrumbsProps = {
  items?: BreadcrumbItem[];
  currentLabel: string;
};

const defaultItems: BreadcrumbItem[] = [
  { label: 'System', to: '/dashboard' },
  { label: 'Roles & Permissions', to: '/iam/roles' },
];

export default function IamBreadcrumbs({ items = defaultItems, currentLabel }: IamBreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-2 mb-8 text-[10px] font-black text-on-surface/40 uppercase tracking-[0.2em] font-be-vietnam">
      {items.map((item) =>
        item.to ? (
          <Link key={item.label} className="hover:text-primary-brand transition-colors" to={item.to}>
            {item.label}
          </Link>
        ) : (
          <span key={item.label}>{item.label}</span>
        )
      )}
      <span className="material-symbols-outlined text-[14px]">chevron_right</span>
      <span className="text-primary-brand">{currentLabel}</span>
    </nav>
  );
}