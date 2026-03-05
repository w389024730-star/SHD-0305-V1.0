'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  CalendarIcon, 
  ChevronDown 
} from 'lucide-react';
import { format, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface DateRangeSelectorProps {
  startDate: Date;
  endDate: Date;
  onDateChange: (start: Date, end: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

export function DateRangeSelector({ 
  startDate, 
  endDate, 
  onDateChange,
  minDate,
  maxDate
}: DateRangeSelectorProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>('all');

  const presets = [
    { label: '全部', value: 'all' },
    { label: '近7天', value: '7' },
    { label: '近14天', value: '14' },
    { label: '近30天', value: '30' },
  ];

  const handlePresetClick = (value: string) => {
    setSelectedPreset(value);
    if (value === 'all') {
      if (minDate && maxDate) {
        onDateChange(minDate, maxDate);
      }
    } else {
      const days = parseInt(value);
      const end = maxDate || new Date();
      const start = subDays(end, days);
      onDateChange(start, end);
    }
  };

  return (
    <div className="flex items-center gap-2 flex-nowrap">
      {/* Preset Buttons */}
      <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1 flex-nowrap">
        {presets.map((preset) => (
          <Button
            key={preset.value}
            variant="ghost"
            size="sm"
            className={cn(
              "h-8 px-3 text-sm whitespace-nowrap transition-all duration-200",
              selectedPreset === preset.value 
                ? "bg-white shadow-sm text-foreground scale-105" 
                : "text-muted-foreground hover:text-foreground hover:bg-white/50"
            )}
            onClick={() => handlePresetClick(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Custom Date Picker - Fixed Width */}
      <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-[300px] justify-between shrink-0 transition-all duration-200 hover:shadow-md">
            <div className="flex items-center gap-2 truncate">
              <CalendarIcon className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm truncate">
                {format(startDate, 'yyyy/MM/dd')} - {format(endDate, 'yyyy/MM/dd')}
              </span>
            </div>
            <ChevronDown className={cn(
              "w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200",
              isCalendarOpen && "rotate-180"
            )} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            defaultMonth={startDate}
            selected={{
              from: startDate,
              to: endDate,
            }}
            onSelect={(range) => {
              if (range?.from && range?.to) {
                setSelectedPreset('custom');
                onDateChange(range.from, range.to);
              }
            }}
            numberOfMonths={2}
            locale={zhCN}
            disabled={(date) => {
              if (minDate && date < minDate) return true;
              if (maxDate && date > maxDate) return true;
              return false;
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
