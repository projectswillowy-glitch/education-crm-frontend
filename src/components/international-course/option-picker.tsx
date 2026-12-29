"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { optionLabels, type CourseOption } from "@/types/international-course";

interface PickerProps {
  options: CourseOption[];
  kind: CourseOption["kind"];
  parentId?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function OptionPicker({ options, kind, parentId = "", value, onChange, error }: PickerProps) {
  const [open, setOpen] = useState(false);
  const label = optionLabels[kind];
  const choices = options.filter(option => option.kind === kind && option.parentId === parentId);
  const disabled = kind === "subcategory" && !parentId;
  const selected = choices.find(item => item.id === value);

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={kind}>{label} *</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={kind} type="button" variant="outline" role="combobox" aria-expanded={open}
            aria-invalid={!!error} aria-required disabled={disabled}
            className="h-10 w-full justify-between rounded-xl px-3 font-normal">
            <span className="truncate">{selected?.name || "Select " + label.toLowerCase()}</span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput placeholder={"Search " + label.toLowerCase()} />
            <CommandList>
              <CommandEmpty>{choices.length ? "No matching options" : "Add options in Data Management → Courses"}</CommandEmpty>
              {choices.map(option => (
                <CommandItem key={option.id} value={option.name} onSelect={() => {
                  onChange(option.id);
                  setOpen(false);
                }}>
                  {option.name}
                  {option.id === value && <Check className="ml-auto" />}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
