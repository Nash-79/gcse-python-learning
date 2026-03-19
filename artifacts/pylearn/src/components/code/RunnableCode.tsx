import { useState, useRef } from "react";
import { Play, Copy, Check, ChevronDown, ChevronUp, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HighlightCode } from "./HighlightCode";

interface RunnableCodeProps {
  code: string;
  title?: string;
  description?: string;
}

export function RunnableCode({ code, title, description }: RunnableCodeProps) {
  const [showRunner, setShowRunner] = useState(false);
  const [editableCode, setEditableCode] = useState(code);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const runCode = () => {
    setIsRunning(true);
    setOutput("");
    setError("");

    if (typeof window === "undefined" || !window.Sk) {
      setError("Python runner (Skulpt) not loaded. Please refresh the page.");
      setIsRunning(false);
      return;
    }

    const Sk = window.Sk;
    let accumulated = "";
    Sk.pre = "output";
    Sk.configure({
      output: (text: string) => {
        accumulated += text;
        setOutput(accumulated);
      },
      read: (x: string) => {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) {
          throw new Error(`File not found: '${x}'`);
        }
        return Sk.builtinFiles.files[x];
      },
    });

    const myPromise = Sk.misceval.asyncToPromise(() =>
      Sk.importMainWithBody("<stdin>", false, showRunner ? editableCode : code, true)
    );

    myPromise.then(
      () => setIsRunning(false),
      (err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
        setIsRunning(false);
      }
    );
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      setEditableCode(editableCode.substring(0, start) + "    " + editableCode.substring(end));
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  return (
    <div className="space-y-3">
      {title && <h3 className="text-xl font-bold font-display">{title}</h3>}
      {description && <p className="text-muted-foreground">{description}</p>}
      
      <div className="relative group">
        <HighlightCode code={code} />
        
        <div className="absolute top-12 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            variant="secondary"
            onClick={copyCode}
            className="h-7 px-2 text-xs bg-white/10 hover:bg-white/20 border-white/10 text-white shadow-lg backdrop-blur-sm"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              if (!showRunner) {
                setEditableCode(code);
                setOutput("");
                setError("");
              }
              setShowRunner(!showRunner);
            }}
            className="h-7 px-3 text-xs bg-primary/90 hover:bg-primary text-white shadow-lg neon-glow backdrop-blur-sm gap-1"
          >
            {showRunner ? (
              <>
                <ChevronUp className="w-3 h-3" /> Close
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" /> Try It
              </>
            )}
          </Button>
        </div>
      </div>

      {showRunner && (
        <div className="rounded-xl border border-primary/30 overflow-hidden bg-card neon-glow animate-in slide-in-from-top-2 fade-in duration-300">
          <div className="flex items-center justify-between px-4 py-2 border-b bg-primary/5">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Terminal className="w-4 h-4" />
              Interactive Editor
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setEditableCode(code); setOutput(""); setError(""); }}
                className="h-7 text-xs text-muted-foreground"
              >
                Reset
              </Button>
              <Button
                size="sm"
                onClick={runCode}
                disabled={isRunning}
                className="h-7 px-3 text-xs gap-1"
              >
                <Play className="w-3 h-3 fill-current" />
                {isRunning ? "Running..." : "Run"}
              </Button>
            </div>
          </div>
          <textarea
            ref={textareaRef}
            value={editableCode}
            onChange={(e) => setEditableCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck="false"
            className="w-full h-[180px] p-4 font-mono text-sm text-blue-100 bg-[#1e1e1e] border-none resize-y focus:outline-none focus:ring-0 min-h-[100px]"
          />
          {(output || error || isRunning) && (
            <div className="border-t border-border/50 p-3 bg-black/90 font-mono text-sm max-h-[150px] overflow-y-auto">
              {isRunning && !output && !error && (
                <span className="text-muted-foreground animate-pulse">Running...</span>
              )}
              {output && <pre className="text-green-400 whitespace-pre-wrap">{output}</pre>}
              {error && <pre className="text-red-400 whitespace-pre-wrap text-xs">{error}</pre>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
