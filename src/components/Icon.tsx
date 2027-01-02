import {
  Activity,
  Boxes,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Moon,
  Pencil,
  Play,
  Search,
  Sun,
  Trash2,
  Users,
  X,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';

type IconName =
  | 'activity'
  | 'check'
  | 'chevronDown'
  | 'close'
  | 'copy'
  | 'edit'
  | 'external'
  | 'inventory'
  | 'moon'
  | 'play'
  | 'search'
  | 'sun'
  | 'trash'
  | 'users';

interface IconProps extends LucideProps {
  name: IconName;
}

const icons: Record<IconName, LucideIcon> = {
  activity: Activity,
  check: Check,
  chevronDown: ChevronDown,
  close: X,
  copy: Copy,
  edit: Pencil,
  external: ExternalLink,
  inventory: Boxes,
  moon: Moon,
  play: Play,
  search: Search,
  sun: Sun,
  trash: Trash2,
  users: Users,
};

export function Icon({ name, className = '', size = 18, ...props }: IconProps) {
  const Component = icons[name];
  return (
    <Component
      className={`ui-icon ${className}`.trim()}
      size={size}
      strokeWidth={1.8}
      aria-hidden="true"
      {...props}
    />
  );
}
