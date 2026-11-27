import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Monitor,
  Palette,
  Shield,
  Trash2,
  Info,
  Save,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useAudit } from '@/hooks/useAudit';
import { usePII } from '@/hooks/usePII';
import type { SanitizationMode } from '@/types';
import { APP_VERSION } from '@/types';

const MODE_LABELS: Record<SanitizationMode, string> = {
  full: 'Full Mask',
  partial: 'Partial Mask',
  pseudonym: 'Pseudonymization',
};

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { clearHistory } = useAudit();
  const { clearWorkspace } = usePII();

  const [defaultMode, setDefaultMode] = React.useState<SanitizationMode>('full');
  const [saved, setSaved] = React.useState(false);

  const handleThemeChange = (t: typeof theme) => {
    setTheme(t);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const handleModeChange = (m: SanitizationMode) => {
    setDefaultMode(m);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-secondary">
          Configure VEILIX preferences and manage your data.
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-4 w-4" /> Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Theme</p>
              <p className="text-xs text-secondary">
                Choose your preferred color scheme
              </p>
            </div>
            <div className="flex gap-2">
              {['light', 'dark', 'system'].map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeChange(t as any)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                    theme === t
                      ? 'bg-accent text-white border-accent'
                      : 'border-input text-secondary hover:bg-accent-50'
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Defaults */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Defaults
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Default sanitization mode
              </p>
              <p className="text-xs text-secondary">
                Mode applied when opening the workspace
              </p>
            </div>
            <div className="flex border rounded-lg border-input p-1">
              {(['full', 'partial', 'pseudonym'] as SanitizationMode[]).map(
                (m) => (
                  <button
                    key={m}
                    onClick={() => handleModeChange(m)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      defaultMode === m
                        ? 'bg-accent text-white'
                        : 'text-secondary hover:bg-accent-50 hover:text-accent'
                    }`}
                  >
                    {MODE_LABELS[m]}
                  </button>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy & data */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4" /> Privacy & Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Clear audit metadata
              </p>
              <p className="text-xs text-secondary">
                Removes all audit history records from local storage
              </p>
            </div>
            <Button
              onClick={() => clearHistory()}
              variant="destructive"
              size="sm"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Clear
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Clear workspace
              </p>
              <p className="text-xs text-secondary">
                Clears current input, output, and pseudonym mappings
              </p>
            </div>
            <Button onClick={() => clearWorkspace()} variant="outline" size="sm">
              <Trash2 className="h-4 w-4 mr-2" /> Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-4 w-4" /> About VEILIX
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border/50">
            <span className="text-sm text-secondary">Version</span>
            <span className="text-sm text-foreground">{APP_VERSION}</span>
          </div>
          <div className="flex items-center justify-between pb-2 border-b border-border/50">
            <span className="text-sm text-secondary">Processing</span>
            <span className="flex items-center gap-1">
              <Badge variant="default" className="px-2 py-0.5">
                Client-side
              </Badge>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-secondary">PII detection</span>
            <span className="text-sm text-foreground">Local regex engine</span>
          </div>
        </CardContent>
      </Card>

      {saved && (
        <div className="mt-4 p-3 rounded-lg border border-green-200 bg-green-50 flex items-center gap-2">
          <Save className="h-4 w-4 text-green-600" />
          <p className="text-sm text-green-700">Settings saved.</p>
        </div>
      )}
    </div>
  );
}
