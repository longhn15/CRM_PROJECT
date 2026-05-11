import React from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

const PageContainer: React.FC<PageContainerProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`p-6 md:p-8 max-w-7xl mx-auto ${className}`}>
      {children}
    </div>
  );
};

export default PageContainer;
