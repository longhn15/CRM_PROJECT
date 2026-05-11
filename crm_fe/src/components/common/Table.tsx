import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  loading?: boolean;
  empty?: boolean;
}

interface TableColumn<T> {
  key: keyof T;
  label: string;
  width?: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

interface TableHeaderProps extends React.TableHTMLAttributes<HTMLTableSectionElement> {}

interface TableBodyProps extends React.TableHTMLAttributes<HTMLTableSectionElement> {}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ loading = false, empty = false, className = '', ...props }, ref) => {
    return (
      <div className="w-full overflow-x-auto rounded-lg border border-gray-200">
        <table
          ref={ref}
          className={`w-full border-collapse bg-white text-sm ${className}`}
          {...props}
        />
      </div>
    );
  }
);

Table.displayName = 'Table';

const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <thead
        ref={ref}
        className={`border-b border-gray-200 bg-gray-50 ${className}`}
        {...props}
      />
    );
  }
);

TableHeader.displayName = 'TableHeader';

const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <tbody
        ref={ref}
        className={`divide-y divide-gray-200 ${className}`}
        {...props}
      />
    );
  }
);

TableBody.displayName = 'TableBody';

interface TableRowProps extends React.TableHTMLAttributes<HTMLTableRowElement> {
  href?: string;
}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <tr
        ref={ref}
        className={`hover:bg-gray-50 transition-colors ${className}`}
        {...props}
      />
    );
  }
);

TableRow.displayName = 'TableRow';

interface TableCellProps extends React.TableHTMLAttributes<HTMLTableCellElement> {
  header?: boolean;
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ header = false, className = '', ...props }, ref) => {
    const Component = header ? 'th' : 'td';
    return (
      <Component
        ref={ref as any}
        className={`px-4 py-3 text-left ${header ? 'font-semibold text-gray-900' : 'text-gray-700'} ${className}`}
        {...(props as any)}
      />
    );
  }
);

TableCell.displayName = 'TableCell';

export { Table, TableHeader, TableBody, TableRow, TableCell };
export type { TableColumn };
export default Table;
