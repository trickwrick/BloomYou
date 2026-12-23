'use client';

import { useEffect, useId, useRef } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

declare global {
  interface Window {
    CKEDITOR?: {
      replace: (
        id: string,
        config?: Record<string, unknown>
      ) => {
        on: (event: string, cb: () => void) => void;
        getData: () => string;
        destroy: (noUpdate?: boolean) => void;
      };
      instances?: Record<
        string,
        {
          destroy: (noUpdate?: boolean) => void;
        }
      >;
    };
  }
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const rawId = useId();
  const editorId = `ckeditor-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let mounted = true;

    function initEditor() {
      if (!mounted || !window.CKEDITOR) return;
      if (window.CKEDITOR.instances?.[editorId]) return;

      const instance = window.CKEDITOR.replace(editorId, {
        height: 220,
        versionCheck: false,
        removePlugins: 'exportpdf',
      });

      instance.on('change', () => {
        onChangeRef.current(instance.getData());
      });
    }

    if (window.CKEDITOR) {
      initEditor();
    } else {
      const existingScript = document.querySelector(
        'script[data-ckeditor="true"]'
      ) as HTMLScriptElement | null;

      if (existingScript) {
        existingScript.addEventListener('load', initEditor);
      } else {
        const script = document.createElement('script');
        script.src = 'https://cdn.ckeditor.com/4.22.1/full/ckeditor.js';
        script.async = true;
        script.dataset.ckeditor = 'true';
        script.addEventListener('load', initEditor);
        document.body.appendChild(script);
      }
    }

    return () => {
      mounted = false;
      try {
        window.CKEDITOR?.instances?.[editorId]?.destroy(true);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [editorId]);

  return (
    <textarea
      id={editorId}
      defaultValue={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-48 w-full rounded-lg border border-deep-teal/20 p-3 text-sm"
    />
  );
}
