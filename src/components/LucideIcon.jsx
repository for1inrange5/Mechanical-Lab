import { Container, Gauge, MoveVertical, Pause, Play, Rocket, RotateCcw, Sigma, Wind } from 'lucide-react';

// Pemetaan nama ikon (sesuai data skenario) ke komponen lucide-react.
const ICONS = {
  sigma: Sigma,
  container: Container,
  gauge: Gauge,
  'move-vertical': MoveVertical,
  wind: Wind,
  rocket: Rocket,
  pause: Pause,
  play: Play,
  'rotate-ccw': RotateCcw,
};

export default function LucideIcon({ name, className = 'w-4 h-4' }) {
  const Icon = ICONS[name];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden="true" />;
}
