import { Wrench } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function PhasePlaceholder({ title, phase }) {
  return (
    <EmptyState
      icon={Wrench}
      title={title}
      description={`This screen is wired into navigation and will be completed in ${phase}.`}
    />
  );
}
