import { Fragment } from 'react';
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
    <nav className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mb-8 text-[10px] font-black text-on-surface/40 uppercase tracking-[0.2em] font-be-vietnam leading-normal">
      {items.map((item, index) => (
        <Fragment key={`${item.label}-${index}`}>
          {item.to ? (
            <Link className="hover:text-primary-brand transition-colors whitespace-nowrap" to={item.to}>
              {item.label}
            </Link>
          ) : (
            <span className="whitespace-nowrap">{item.label}</span>
          )}
          <span className="material-symbols-outlined text-[12px] flex items-center justify-center select-none">chevron_right</span>
        </Fragment>
      ))}
      <span className="text-primary-brand whitespace-nowrap">{currentLabel}</span>
    </nav>
  );
}