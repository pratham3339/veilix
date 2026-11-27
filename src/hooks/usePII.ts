/**
 * VEILIX PII Processing Hook
 * Handles text sanitization, mode switching, and workspace state.
 * No document content is persisted to storage.
 */

import { useState, useCallback } from 'react';
import type {
  SanitizationMode,
  SanitizationResult,
} from '@/types';
import { sanitizeText, resetPseudonymState } from '@/utils/redaction';

export function usePII() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<SanitizationMode>('full');
  const [result, setResult] = useState<SanitizationResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const process = useCallback(
    (text: string, m: SanitizationMode) => {
      setIsProcessing(true);
      setError(null);
      try {
        // Small delay to allow UI to show processing state for UX
        const res = sanitizeText(text, m);
        setResult(res);
        return res;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Processing failed';
        setError(message);
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const handleInputChange = useCallback(
    (text: string) => {
      setInput(text);
      if (text.trim().length === 0) {
        setResult(null);
        return;
      }
      process(text, mode);
    },
    [mode, process]
  );

  const handleModeChange = useCallback(
    (m: SanitizationMode) => {
      setMode(m);
      if (input.trim().length > 0) {
        process(input, m);
      } else {
        resetPseudonymState();
        setResult(null);
      }
    },
    [input, process]
  );

  const clearWorkspace = useCallback(() => {
    setInput('');
    setResult(null);
    setError(null);
    resetPseudonymState();
  }, []);

  const loadDemoData = useCallback((demoText: string) => {
    setInput(demoText);
    process(demoText, mode);
  }, [mode, process]);

  return {
    input,
    mode,
    result,
    isProcessing,
    error,
    setError,
    setInput,
    handleInputChange,
    handleModeChange,
    clearWorkspace,
    loadDemoData,
    setMode,
  };
}
