import React from 'react';
import { cn } from '../../lib/utils';
import { Check } from 'lucide-react';

export interface StepItem {
  number: number;
  title: string;
  subtitle?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  className,
}) => {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#e5eeff] -z-0" />
        {/* Active progress track line */}
        <div
          className="absolute top-4 left-6 h-0.5 bg-[#0059bb] transition-all duration-300 -z-0"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
        />

        {steps.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;

          return (
            <div
              key={step.number}
              className="flex flex-col items-center relative z-10 select-none group"
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-200 border-2',
                  isCompleted
                    ? 'bg-[#0059bb] border-[#0059bb] text-white shadow-xs'
                    : isCurrent
                    ? 'bg-white border-[#0059bb] text-[#0059bb] ring-4 ring-[#0059bb]/15 shadow-sm'
                    : 'bg-white border-[#dce9ff] text-[#717786]'
                )}
              >
                {isCompleted ? <Check className="size-4 stroke-[3]" /> : step.number}
              </div>

              <span
                className={cn(
                  'text-[10px] sm:text-[11px] font-semibold mt-1.5 text-center transition-colors max-w-[65px] min-[380px]:max-w-[80px] sm:max-w-none truncate sm:whitespace-normal',
                  isCurrent
                    ? 'text-[#0059bb] font-bold'
                    : isCompleted
                    ? 'text-[#0b1c30]'
                    : 'text-[#717786]'
                )}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
