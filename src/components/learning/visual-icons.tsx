import {
  AppWindow,
  BrainCircuit,
  ChartNoAxesCombined,
  Cloud,
  Code2,
  Database,
  FileText,
  GitBranch,
  Network,
  Search,
  Server,
  ShieldCheck,
  UserRound,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export const visualIcons = {
  app: AppWindow,
  server: Server,
  database: Database,
  shield: ShieldCheck,
  brain: BrainCircuit,
  workflow: Workflow,
  search: Search,
  tool: Wrench,
  chart: ChartNoAxesCombined,
  file: FileText,
  user: UserRound,
  queue: GitBranch,
  cloud: Cloud,
  code: Code2,
  network: Network,
} satisfies Record<string, LucideIcon>;

export type VisualIconName = keyof typeof visualIcons;

export function VisualIcon({
  name,
  size = 20,
  className,
}: {
  name: VisualIconName;
  size?: number;
  className?: string;
}) {
  const Icon = visualIcons[name];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" className={className} />;
}
