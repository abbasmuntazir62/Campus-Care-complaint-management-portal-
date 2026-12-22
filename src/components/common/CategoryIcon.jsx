import React from 'react';
import {
  Monitor,
  Cpu,
  Projector,
  Wifi,
  Zap,
  Building2,
  Utensils,
  Sparkles,
  BookOpen,
  Droplets,
  Home,
  MoreHorizontal,
} from 'lucide-react';
import { COMPLAINT_CATEGORIES } from '@/config/institution';

const ICON_MAP = {
  Monitor,
  Cpu,
  Projector,
  Wifi,
  Zap,
  Building2,
  Utensils,
  Sparkles,
  BookOpen,
  Droplets,
  Home,
  MoreHorizontal,
};

export default function CategoryIcon({
  iconName,
  categoryName,
  className = 'h-5 w-5',
}) {
  let resolvedName = iconName;
  if (!resolvedName && categoryName) {
    const match = COMPLAINT_CATEGORIES.find(
      (c) => c.name === categoryName || c.shortLabel === categoryName
    );
    resolvedName = match?.icon;
  }
  const Icon = ICON_MAP[resolvedName] || MoreHorizontal;
  return <Icon className={className} />;
}
