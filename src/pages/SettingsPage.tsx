import { AppWindow, Brush, Building2, Download, HardDrive, SlidersHorizontal, Users } from 'lucide-react';
import AppShell from '@/components/AppShell';

const SECTIONS = [
  { label: 'Workspace Settings', icon: Building2 },
  { label: 'Users', icon: Users },
  { label: 'Branding', icon: Brush },
  { label: 'Export Preferences', icon: Download },
  { label: 'App Preferences', icon: AppWindow },
  { label: 'Storage', icon: HardDrive },
  { label: 'Advanced Controls', icon: SlidersHorizontal },
];

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <p className="section-title mb-2">Settings</p>
        <h1 className="text-3xl font-bold mb-8">Workspace Settings</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SECTIONS.map(({ label, icon: Icon }) => (
            <div key={label} className="card p-5">
              <Icon className="w-5 h-5 text-accent-soft mb-3" />
              <p className="font-semibold">{label}</p>
              <p className="text-sm text-white/45 mt-1">Configuration section placeholder.</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
