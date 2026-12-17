import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav className="flex items-center space-x-2 text-xs font-mono text-surface-textMuted py-3">
      <Link to="/" className="hover:text-onyx uppercase tracking-wider transition-colors">
        Home
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-3.5 h-3.5 text-surface-border flex-shrink-0" />
          {item.href ? (
            <Link to={item.href} className="hover:text-onyx uppercase tracking-wider transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-onyx font-bold uppercase tracking-wider truncate max-w-xs">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

