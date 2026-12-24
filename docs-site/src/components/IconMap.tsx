import {
  BookOpen,
  Boxes,
  CheckCircle2,
  Code2,
  Compass,
  Database,
  GitBranch,
  Home,
  Layers,
  Monitor,
  Rocket,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  home: Home,
  compass: Compass,
  layers: Layers,
  shield: ShieldCheck,
  boxes: Boxes,
  gitBranch: GitBranch,
  database: Database,
  code: Code2,
  monitor: Monitor,
  checkCircle: CheckCircle2,
  rocket: Rocket,
  sparkles: Sparkles,
  bookOpen: BookOpen,
};

export function NavIcon({ iconKey, className = 'h-4 w-4' }: { iconKey: string; className?: string }) {
  const Icon = ICON_MAP[iconKey] ?? BookOpen;
  return <Icon className={className} />;
}
