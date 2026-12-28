import { Cog, Container, Gauge, MoveVertical, Orbit, Pause, Play, Rocket, RotateCcw, Wind, Wrench } from 'lucide-react';

// Pemetaan nama ikon (sesuai data skenario) ke komponen lucide-react.
const ICONS = {
  container: Container,
  gauge: Gauge,
  'move-vertical': MoveVertical,
  wind: Wind,
  rocket: Rocket,
  cog: Cog,
  orbit: Orbit,
  wrench: Wrench,
  pause: Pause,
  play: Play,
  'rotate-ccw': RotateCcw,
};

export default function LucideIcon({ name, className = 'w-4 h-4' }) {
  const Icon = ICONS[name];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden="true" />;
}
