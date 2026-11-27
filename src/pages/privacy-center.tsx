import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ShieldCheck,
  Lock,
  Network,
  Database,
  AlertTriangle,
  EyeOff,
  Save,
} from 'lucide-react';

export function PrivacyCenterPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Privacy Center</h1>
        <p className="text-sm text-secondary">
          How VEILIX protects your data and why it never leaves your browser.
        </p>
      </div>

      {/* Status banner */}
      <div className="mb-8 p-4 rounded-lg border border-emerald-200 bg-emerald-50 flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-600" />
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            LOCAL PROCESSING ACTIVE
          </p>
          <p className="text-xs text-emerald-700">
            All PII detection and sanitization runs entirely in your browser.
            Nothing is uploaded.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Privacy guarantees */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Privacy Guarantees</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PrivacyGuarantee
              icon={<Network className="h-5 w-5 text-veilix-600" />}
              title="No server upload"
              description="Document text is never transmitted to an application server or any external endpoint."
            />
            <PrivacyGuarantee
              icon={<Lock className="h-5 w-5 text-veilix-600" />}
              title="No external AI"
              description="PII detection uses local regex-based pattern matching. No AI APIs are called."
            />
            <PrivacyGuarantee
              icon={<Database className="h-5 w-5 text-veilix-600" />}
              title="In-memory pseudonymization"
              description="Pseudonym mappings exist only in memory during a session and are cleared when you clear the workspace."
            />
            <PrivacyGuarantee
              icon={<EyeOff className="h-5 w-5 text-veilix-600" />}
              title="No PII in audit history"
              description="Audit history stores only metadata (document name, counts, mode, status). No original text or PII values are saved."
            />
            <PrivacyGuarantee
              icon={<Save className="h-5 w-5 text-veilix-600" />}
              title="No localStorage documents"
              description="Original documents are never written to localStorage or sessionStorage."
            />
            <PrivacyGuarantee
              icon={<Network className="h-5 w-5 text-veilix-600" />}
              title="Client-side file handling"
              description="TXT and CSV upload/download use the Browser File API and Blob URLs processed entirely in-browser."
            />
          </CardContent>
        </Card>

        {/* Limitations */}
        <Card>
          <CardHeader>
            <CardTitle>Limitations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Automated detection is not perfect
                </p>
                <p className="text-xs text-secondary">
                  VEILIX may miss sensitive information or flag non-sensitive
                  text. Always review sanitized output before sharing.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-secondary">
                Detection is format-based. It identifies patterns that resemble
                PII but cannot verify whether a value is genuinely sensitive.
              </p>
              <p className="text-sm text-secondary">
                Luhn validation for credit cards checks mathematical validity
                only; it does not confirm a card is active or issued.
              </p>
              <p className="text-sm text-secondary">
                Aadhaar-like detection identifies 12-digit candidates. A format
                match does not prove authenticity.
              </p>
            </div>

            <Button
              onClick={() => {}}
              className="w-full"
              disabled
            >
              I understand the limitations
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Data flow */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Data Flow</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <FlowStep number={1} label="Paste or upload text" />
            <Arrow />
            <FlowStep number={2} label="Local PII detection" />
            <Arrow />
            <FlowStep number={3} label="Sanitization (in memory)" />
            <Arrow />
            <FlowStep number={4} label="Download sanitized output" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PrivacyGuarantee({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center bg-veilix-50 text-veilix-600">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-secondary">{description}</p>
      </div>
    </div>
  );
}

function FlowStep({ number, label }: { number: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="h-8 w-8 rounded-full bg-veilix-600 flex items-center justify-center text-white font-semibold text-sm">
        {number}
      </div>
      <p className="text-xs text-secondary text-center">{label}</p>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      className="h-4 w-4 text-secondary"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 5l7 7-7 7"
      />
    </svg>
  );
}
