import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-surface-card rounded-lg border border-surface-border overflow-hidden animate-pulse">
      <div className="aspect-square bg-surface-dim w-full" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-surface-dim rounded w-1/3" />
        <div className="h-4 bg-surface-dim rounded w-4/5" />
        <div className="h-3 bg-surface-dim rounded w-1/2" />
        <div className="pt-2 flex justify-between items-center">
          <div className="h-5 bg-surface-dim rounded w-1/4" />
          <div className="w-8 h-8 bg-surface-dim rounded" />
        </div>
      </div>
    </div>
  );
};

export const CatalogSkeletonGrid: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};

