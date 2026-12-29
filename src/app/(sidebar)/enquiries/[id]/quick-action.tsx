import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type QuickActionProps = {
  label: string;
  icon: LucideIcon;
  className?: string;
  disabled?: boolean;
} & (
  | { href: string; external?: boolean; onClick?: never }
  | { onClick?: () => void; href?: never; external?: never }
);

export function QuickAction({ label, icon: Icon, className, href, external, onClick, disabled }: QuickActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          asChild={!!href}
          className={cn('size-10 rounded-full bg-muted/40 hover:border-primary/40 hover:text-primary', className)}
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
        >
          {href ? (
            <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
              <Icon className="size-[18px]" />
            </a>
          ) : (
            <Icon className="size-[18px]" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
