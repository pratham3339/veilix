import * as React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CategoryBadge } from '@/components/ui/badge';
import {
  FileText,
  FileType,
  Copy,
  Download,
  Trash2,
  AlertCircle,
  Loader2,
  File,
  ShieldCheck,
} from 'lucide-react';
import { usePII } from '@/hooks/usePII';
import type { SanitizationMode } from '@/types';
import { getCategoryLabel } from '@/utils/pii-detection';
import { DEMO_TEXT, DEMO_CSV, DEMO_NOTICE } from '@/data/demo-data';

const MODE_LABELS: Record<SanitizationMode, string> = {
  full: 'Full Mask',
  partial: 'Partial Mask',
  pseudonym: 'Pseudonymization',
};

const MODE_DESCRIPTIONS: Record<SanitizationMode, string> = {
  full: 'Replace all detected PII with [REDACTED]',
  partial: 'Preserve limited non-sensitive information',
  pseudonym: 'Replace repeated values with stable placeholders',
};

export function WorkspacePage() {
  const {
    input,
    mode,
    result,
    isProcessing,
    error,
    setInput,
    handleInputChange,
    handleModeChange,
    clearWorkspace,
    loadDemoData,
    setError,
  } = usePII();

  const txtInputRef = React.useRef<HTMLInputElement>(null);
  const csvInputRef = React.useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = React.useState<string | null>(null);
  const [fileType, setFileType] = React.useState<'txt' | 'csv' | null>(null);
  const [copied, setCopied] = React.useState(false);

  const charCount = input.length;
  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setInput(text);
      setFileName(file.name);
      setFileType(file.name.endsWith('.csv') ? 'csv' : 'txt');
    };
    reader.onerror = () => {
      setError('Failed to read file.');
    };
    reader.readAsText(file);
  };

  const handleTxtClick = () => {
    txtInputRef.current?.click();
  };

  const handleCsvClick = () => {
    csvInputRef.current?.click();
  };

  const handleTxtChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleLoadDemo = () => {
    loadDemoData(DEMO_TEXT);
    setFileName('demo-data.txt');
    setFileType('txt');
  };

  const handleLoadDemoCSV = () => {
    setInput(DEMO_CSV);
    setFileName('demo-data.csv');
    setFileType('csv');
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.sanitized);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const ext = fileType === 'csv' ? 'csv' : 'txt';
    const blob = new Blob([result.sanitized], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sanitized-${fileName || 'document'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const entities = result?.entities ?? [];
  const sortedEntities = [...entities].sort((a, b) =>
    getCategoryLabel(a.category).localeCompare(getCategoryLabel(b.category))
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <header className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Sanitization Workspace
              </h1>
              <p className="text-sm text-secondary">
                Detect and sanitize PII locally. No data leaves your browser.
              </p>
            </div>
          </div>
        </header>

        {/* Error / status */}
        {error && (
          <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        {/* Mode selector */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-secondary">
              Sanitization Mode
            </span>
            <div className="flex border rounded-lg border-input bg-background p-1">
              {(['full', 'partial', 'pseudonym'] as SanitizationMode[]).map(
                (m) => (
                  <button
                    key={m}
                    onClick={() => handleModeChange(m)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      mode === m
                        ? 'bg-accent text-white'
                        : 'text-secondary hover:bg-accent-50 hover:text-accent'
                    }`}
                  >
                    {MODE_LABELS[m]}
                  </button>
                )
              )}
            </div>
            <p className="text-xs text-secondary">{MODE_DESCRIPTIONS[mode]}</p>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadDemo}
              className="text-sm text-secondary flex items-center gap-1 hover:text-accent"
            >
              <File className="h-4 w-4" /> Load Demo Data (TXT)
            </button>
            <button
              onClick={handleLoadDemoCSV}
              className="text-sm text-secondary flex items-center gap-1 hover:text-accent"
            >
              <FileType className="h-4 w-4" /> Load Demo Data (CSV)
            </button>
          </div>
        </div>

        {/* Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Original input panel */}
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm">Original Input</CardTitle>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                <span className="text-xs text-secondary">Original</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-secondary">
                  {charCount} characters • {wordCount} words
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTxtClick}
                    className="text-xs border rounded px-2 py-1 hover:bg-accent-50"
                  >
                    <FileText className="h-3 w-3 mr-1" /> Upload TXT
                    <input
                      ref={txtInputRef}
                      type="file"
                      accept=".txt"
                      className="hidden"
                      onChange={handleTxtChange}
                    />
                  </button>
                  <button
                    onClick={handleCsvClick}
                    className="text-xs border rounded px-2 py-1 hover:bg-accent-50"
                  >
                    <FileType className="h-3 w-3 mr-1" /> Upload CSV
                    <input
                      ref={csvInputRef}
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={handleCsvChange}
                    />
                  </button>
                </div>
              </div>

              <textarea
                className="flex-1 w-full font-mono text-sm leading-relaxed p-3 rounded-lg border border-input bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Paste text here or upload a file…"
                spellCheck={false}
                rows={20}
              />

              <div className="mt-3 flex items-center justify-between">
                {fileName && (
                  <span className="text-xs text-secondary">
                    {fileType === 'csv' ? '📄' : '📝'} {fileName}
                  </span>
                )}
                <button
                  onClick={clearWorkspace}
                  className="text-xs text-destructive hover:text-red-600 flex items-center gap-1"
                >
                  <Trash2 className="h-3 w-3" /> Clear
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Sanitized output panel */}
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm">Sanitized Output</CardTitle>
              <Badge variant="default" className="px-2 py-1">
                {MODE_LABELS[mode]}
              </Badge>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-secondary">
                  {result ? result.entityCount + ' entities' : '0 entities'}
                  detected • {result ? result.sanitizedCount : 0} sanitized
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    disabled={!result || isProcessing}
                    className="text-xs border rounded px-2 py-1 disabled:opacity-50 hover:bg-accent-50"
                  >
                    <Copy className="h-3 w-3 mr-1" /> {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={!result || isProcessing}
                    className="text-xs border rounded px-2 py-1 disabled:opacity-50 hover:bg-accent-50"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    {fileType === 'csv' ? 'Download CSV' : 'Download TXT'}
                  </button>
                </div>
              </div>

              <div
                className="flex-1 w-full font-mono text-sm leading-relaxed p-3 rounded-lg border border-input bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring overflow-y-auto"
              >
                {isProcessing && (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  </div>
                )}
                {!isProcessing && result ? (
                  <pre className="whitespace-pre-wrap break-all">{result.sanitized}</pre>
                ) : !isProcessing && !result && input.trim() === '' ? (
                  <p className="text-secondary text-sm italic">
                    Sanitized output will appear here.
                  </p>
                ) : null}
              </div>

              {result && !isProcessing && (
                <div className="mt-3 flex items-center justify-between text-xs text-secondary">
                  <span>Processing: {result.processingTimeMs}ms</span>
                  <span>Local processing</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Entity list */}
        {entities.length > 0 && (
          <Card className="mt-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Detected Entities
                <span className="ml-2 text-xs font-normal text-secondary">
                  ({entities.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-left border-b border-border">
                      <th className="pb-2 text-secondary font-medium">Category</th>
                      <th className="pb-2 text-secondary font-medium">Value</th>
                      <th className="pb-2 text-secondary font-medium">Position</th>
                      <th className="pb-2 text-secondary font-medium">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedEntities.map((entity) => (
                      <tr key={entity.id} className="border-b border-border/50">
                        <td className="py-2">
                          <CategoryBadge
                            category={entity.category}
                            size="sm"
                          />
                        </td>
                        <td className="py-2 font-mono text-xs">
                          {entity.value}
                        </td>
                        <td className="py-2 text-secondary text-xs">
                          {entity.start}–{entity.end}
                        </td>
                        <td className="py-2 text-secondary text-xs">
                          {entity.confidence}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Demo notice */}
        <div className="mt-6 p-4 rounded-lg border border-amber-100 bg-amber-50 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <div>
            <p className="text-sm text-amber-700 font-medium">
              {DEMO_NOTICE}
            </p>
            <p className="text-xs text-amber-600 mt-1">
              All processing is client-side. No document content is transmitted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
