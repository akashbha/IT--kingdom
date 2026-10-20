import React from 'react';

export interface IconProps {
  name: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, className = '' }) => {
  return (
    <span className={`material-symbols-outlined select-none inline-block align-middle ${className}`}>
      {name}
    </span>
  );
};

export default Icon;
