import { useState, useRef, useCallback } from "react";
import { BookOpen, TerminalSquare, Info, Play, RotateCcw, Terminal, AlertTriangle, Maximize2, Minimize2, Copy, Check, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const challenges = [
  {
    title: "Even or Odd",
    description: "Check if a number is even or odd using the modulo operator %.",
    difficulty: "Easy",
    starter: `number = 7\n\nif number % 2 == 0:\n    print(f"{number} is even")\nelse:\n    print(f"{number} is odd")`,
  },
  {
    title: "FizzBuzz",
    description: "Print numbers 1-20. Multiples of 3 → 'Fizz', 5 → 'Buzz', both → 'FizzBuzz'.",
    difficulty: "Medium",
    starter: `for i in range(1, 21):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)`,
  },
  {
    title: "Reverse a String",
    description: "Reverse a string using slicing. Try it with your own name!",
    difficulty: "Easy",
    starter: `name = "Python"\nreversed_name = name[::-1]\nprint(f"{name} reversed is {reversed_name}")`,
  },
  {
    title: "Times Table",
    description: "Generate a times table for any number using a for loop.",
    difficulty: "Easy",
    starter: `number = 7\n\nfor i in range(1, 13):\n    print(f"{number} x {i} = {number * i}")`,
  },
  {
    title: "Password Checker",
    description: "Check if a password meets minimum length and contains a digit.",
    difficulty: "Medium",
    starter: `password = "hello123"\n\nif len(password) >= 8:\n    has_digit = False\n    for char in password:\n        if char.isdigit():\n            has_digit = True\n    if has_digit:\n        print("Strong password!")\n    else:\n        print("Add a number")\nelse:\n    print("Too short!")`,
  },
  {
    title: "Bubble Sort",
    description: "Sort a list of numbers without using the built-in sort function.",
    difficulty: "Hard",
    starter: `numbers = [64, 34, 25, 12, 22, 11, 90]\n\nfor i in range(len(numbers)):\n    for j in range(0, len(numbers) - i - 1):\n        if numbers[j] > numbers[j+1]:\n            numbers[j], numbers[j+1] = numbers[j+1], numbers[j]\n\nprint("Sorted:", numbers)`,
  },
  {
    title: "Linear Search",
    description: "Search for a target value in a list and return its index.",
    difficulty: "Medium",
    starter: `def linear_search(data, target):\n    for i in range(len(data)):\n        if data[i] == target:\n            return i\n    return -1\n\nnumbers = [4, 2, 7, 1, 9, 3]\ntarget = 7\nresult = linear_search(numbers, target)\n\nif result != -1:\n    print(f"Found {target} at index {result}")\nelse:\n    print(f"{target} not found")`,
  },
  {
    title: "Caesar Cipher",
    description: "Encrypt a message by shifting each letter by a fixed number of positions.",
    difficulty: "Hard",
    starter: `def caesar_cipher(text, shift):\n    result = ""\n    for char in text:\n        if char.isalpha():\n            base = ord('A') if char.isupper() else ord('a')\n            shifted = (ord(char) - base + shift) % 26 + base\n            result += chr(shifted)\n        else:\n            result += char\n    return result\n\nmessage = "Hello World"\nencrypted = caesar_cipher(message, 3)\nprint(f"Original:  {message}")\nprint(f"Encrypted: {encrypted}")\nprint(f"Decrypted: {caesar_cipher(encrypted, -3)}")`,
  },
];

const difficultyColors: Record<string, string> = {
  "Easy": "text-green-400 bg-green-500/10 border-green-500/20",
  "Medium": "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  "Hard": "text-red-400 bg-red-500/10 border-red-500/20",
};

const defaultCode = `# Python Playground — write anything you like!
# Press Run (or Ctrl+Enter) to execute your code

def greet(name):
    return f"Hello, {name}! Welcome to PyLearn."

print(greet("Student"))

# Try adding a loop:
for i in range(1, 6):
    print(f"  Loop #{i}")
`;

export default function Playground() {
  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showChallenges, setShowChallenges] = useState(true);
  const [editorHeight, setEditorHeight] = useState(500);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resizeRef = useRef<{ startY: number; startH: number } | null>(null);

  const runCode = useCallback(() => {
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
      Sk.importMainWithBody("<stdin>", false, code, true)
    );

    myPromise.then(
      () => setIsRunning(false),
      (err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
        setIsRunning(false);
      }
    );
  }, [code]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      setCode(code.substring(0, start) + "    " + code.substring(end));
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      runCode();
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadChallenge = (starter: string) => {
    setCode(starter);
    setOutput("");
    setError("");
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    resizeRef.current = { startY: e.clientY, startH: editorHeight };
    const handleMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const delta = ev.clientY - resizeRef.current.startY;
      setEditorHeight(Math.max(200, Math.min(900, resizeRef.current.startH + delta)));
    };
    const handleUp = () => {
      resizeRef.current = null;
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
    };
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
  };

  return (
    <div className={`flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-background' : ''} mx-auto px-4 py-4`}>
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary neon-glow">
            <TerminalSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">Python Playground</h1>
            <p className="text-xs text-muted-foreground">Write, run, experiment — Ctrl+Enter to execute</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="rounded-full hover:bg-primary/10" title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="rounded-2xl overflow-hidden border border-border/50 shadow-xl bg-card neon-border flex flex-col" style={isFullscreen ? { flex: 1 } : {}}>
            <div className="flex items-center justify-between px-4 py-2.5 border-b bg-muted/30">
              <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <Terminal className="w-4 h-4 text-primary" />
                  main.py
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={copyCode} className="h-7 text-xs text-muted-foreground gap-1 hover:text-foreground">
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setCode(defaultCode); setOutput(""); setError(""); }} className="h-7 text-xs text-muted-foreground gap-1 hover:text-foreground">
                  <RotateCcw className="w-3 h-3" /> Reset
                </Button>
                <Button
                  size="sm"
                  onClick={runCode}
                  disabled={isRunning}
                  className="h-8 px-5 bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/20 gap-1.5 font-semibold hover:shadow-primary/30"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isRunning ? "Running..." : "Run"}
                </Button>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row min-h-0" style={isFullscreen ? { flex: 1 } : { height: editorHeight }}>
              <div className="flex-1 min-h-0 relative">
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                  spellCheck="false"
                  className="w-full h-full p-4 font-mono text-sm text-blue-100 bg-[#0d1117] border-none resize-none focus:outline-none placeholder:text-muted-foreground/30 leading-6"
                  placeholder="Type your Python code here..."
                />
              </div>
              <div className="lg:w-2/5 flex flex-col border-t lg:border-t-0 lg:border-l border-border/30 min-h-[150px] lg:min-h-0">
                <div className="px-4 py-2 border-b bg-muted/20 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full transition-colors ${isRunning ? 'bg-yellow-500 animate-pulse' : output ? 'bg-green-500' : error ? 'bg-red-500' : 'bg-muted-foreground/30'}`} />
                  Console Output
                </div>
                <div className="flex-1 p-4 bg-[#0d1117] font-mono text-sm overflow-y-auto">
                  {isRunning && !output && !error && (
                    <div className="text-muted-foreground animate-pulse flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5" /> Running...
                    </div>
                  )}
                  {!isRunning && !output && !error && (
                    <div className="text-muted-foreground/40 italic text-xs flex items-center gap-2">
                      <Play className="w-3 h-3" /> Click Run or press Ctrl+Enter
                    </div>
                  )}
                  {output && (
                    <pre className="text-green-400 whitespace-pre-wrap leading-6">{output}</pre>
                  )}
                  {error && (
                    <div className="flex items-start gap-2 text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <pre className="whitespace-pre-wrap text-xs">{error}</pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {!isFullscreen && (
            <div
              className="h-2 cursor-row-resize flex items-center justify-center group"
              onMouseDown={handleResizeStart}
            >
              <div className="w-16 h-1 rounded-full bg-border/50 group-hover:bg-primary/40 transition-colors"></div>
            </div>
          )}
        </div>
        
        <div className={`${isFullscreen ? 'w-80' : 'w-full lg:w-72 xl:w-80'} shrink-0 flex flex-col gap-3 overflow-y-auto`}>
          <button
            type="button"
            onClick={() => setShowChallenges(!showChallenges)}
            className="font-semibold flex items-center justify-between text-sm px-1 w-full text-left hover:text-primary transition-colors"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-secondary" />
              Quick Challenges
              <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{challenges.length}</span>
            </span>
            {showChallenges ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>
          
          {showChallenges && challenges.map((ch, i) => (
            <Card key={i} className="bg-card hover:border-primary/50 transition-all cursor-pointer group rounded-xl card-shine" onClick={() => loadChallenge(ch.starter)}>
              <CardContent className="p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm group-hover:text-primary transition-colors flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-muted text-[10px] flex items-center justify-center font-mono text-muted-foreground">{i + 1}</span>
                    {ch.title}
                  </h4>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${difficultyColors[ch.difficulty]}`}>
                    {ch.difficulty}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed ml-7">
                  {ch.description}
                </p>
              </CardContent>
            </Card>
          ))}

          <div className="mt-2 p-3 rounded-xl bg-accent/10 border border-accent/20 text-xs leading-relaxed flex gap-2">
            <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <p className="text-accent-foreground/80">
              Runs entirely in your browser via Skulpt. Standard Python 3 syntax supported — no installation needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
