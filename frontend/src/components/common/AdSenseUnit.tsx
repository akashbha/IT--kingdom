import React from 'react';

export interface AdSenseUnitProps {
  slot?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'fluid';
  layoutKey?: string;
  layout?: string;
  className?: string;
  showPlaceholder?: boolean;
}

/**
 * AdSenseUnit component
 * In production, renders nothing and loads zero AdSense scripts until the publisher account is verified.
 */
export const AdSenseUnit: React.FC<AdSenseUnitProps> = () => {
  return null;
};
