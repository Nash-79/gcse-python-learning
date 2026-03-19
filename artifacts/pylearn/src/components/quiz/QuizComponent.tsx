import { useState, useMemo } from "react";
import { CheckCircle2, XCircle, Trophy, ArrowRight, RotateCcw, Lightbulb, Sparkles, Flame, Zap, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import confetti from "canvas-confetti";
import { useSubmitQuizResult } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProgressQueryKey, getGetTopicProgressQueryKey } from "@workspace/api-client-react";

export type Difficulty = "easy" | "medium" | "hard";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
  difficulty?: Difficulty;
}

interface QuizComponentProps {
  topicSlug: string;
  questions: QuizQuestion[];
  onGenerateMore?: () => void;
  isGenerating?: boolean;
}

const difficultyConfig = {
  easy: { label: "Easy", icon: Zap, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30 hover:bg-green-500/20", activeBg: "bg-green-500 text-white" },
  medium: { label: "Medium", icon: Flame, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20", activeBg: "bg-yellow-500 text-black" },
  hard: { label: "Hard", icon: Target, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30 hover:bg-red-500/20", activeBg: "bg-red-500 text-white" },
};

export function QuizComponent({ topicSlug, questions, onGenerateMore, isGenerating }: QuizComponentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | "all">("all");

  const submitQuiz = useSubmitQuizResult();
  const queryClient = useQueryClient();

  const filteredQuestions = useMemo(() => {
    if (selectedDifficulty === "all") return questions;
    return questions.filter(q => q.difficulty === selectedDifficulty);
  }, [questions, selectedDifficulty]);

  const activeQuestions = filteredQuestions.length > 0 ? filteredQuestions : questions;
  const currentQ = activeQuestions[currentIndex];
  const progressPercent = activeQuestions.length > 0 ? (currentIndex / activeQuestions.length) * 100 : 0;

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
  };

  const handleNext = () => {
    const earnedPoint = selectedOption === currentQ.correctIndex ? 1 : 0;
    const newScore = score + earnedPoint;

    if (currentIndex < activeQuestions.length - 1) {
      setScore(newScore);
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
    } else {
      finishQuiz(newScore);
    }
  };

  const finishQuiz = (computedScore: number) => {
    setFinalScore(computedScore);
    setIsFinished(true);

    if (computedScore >= activeQuestions.length * 0.8) {
      triggerConfetti();
    }

    submitQuiz.mutate({
      data: {
        topicSlug,
        score: computedScore,
        totalQuestions: activeQuestions.length
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTopicProgressQueryKey(topicSlug) });
      }
    });
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setFinalScore(0);
    setIsFinished(false);
    setShowHint(false);
  };

  const switchDifficulty = (d: Difficulty | "all") => {
    setSelectedDifficulty(d);
    restartQuiz();
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }
      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250) as ReturnType<typeof setInterval>;
    return interval;
  };

  const hasDifficultyTags = questions.some(q => q.difficulty);
  const difficultyCounts = {
    easy: questions.filter(q => q.difficulty === "easy").length,
    medium: questions.filter(q => q.difficulty === "medium").length,
    hard: questions.filter(q => q.difficulty === "hard").length,
  };

  if (isFinished) {
    const percentage = Math.round((finalScore / activeQuestions.length) * 100);
    const isSuccess = percentage >= 60;

    return (
      <Card className="w-full border-primary/20 shadow-xl overflow-hidden relative neon-glow">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent animate-shimmer"></div>
        <CardContent className="pt-12 pb-8 flex flex-col items-center text-center">
          <div className={`w-28 h-28 rounded-full flex items-center justify-center mb-6 ${isSuccess ? 'bg-success/20 text-success neon-glow-green' : 'bg-destructive/20 text-destructive'}`}>
            <Trophy className={`w-14 h-14 ${isSuccess ? 'animate-bounce' : ''}`} />
          </div>
          <h3 className="text-3xl font-display font-bold mb-2">
            {percentage >= 80 ? "Outstanding! 🎉" : isSuccess ? "Great Work!" : "Keep Practicing!"}
          </h3>
          <p className="text-muted-foreground mb-2 text-lg">
            You scored <span className="font-bold text-foreground">{finalScore}</span> out of <span className="font-bold text-foreground">{activeQuestions.length}</span> ({percentage}%)
          </p>
          {selectedDifficulty !== "all" && (
            <Badge variant="outline" className="mb-6">{difficultyConfig[selectedDifficulty].label} Mode</Badge>
          )}

          <div className="flex gap-3 flex-wrap justify-center mt-4">
            <Button onClick={restartQuiz} variant="outline" className="gap-2 hover-elevate">
              <RotateCcw className="w-4 h-4" /> Try Again
            </Button>
            {onGenerateMore && (
              <Button onClick={onGenerateMore} disabled={isGenerating} className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                <Sparkles className="w-4 h-4" />
                {isGenerating ? "Generating..." : "AI Quiz"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentQ) {
    return (
      <Card className="w-full p-8 text-center">
        <p className="text-muted-foreground mb-4">No questions available for this difficulty level.</p>
        <Button onClick={() => switchDifficulty("all")} variant="outline">Show All Questions</Button>
      </Card>
    );
  }

  return (
    <Card className="w-full border-border/50 shadow-lg">
      <CardHeader className="pb-4">
        {hasDifficultyTags && (
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => switchDifficulty("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${selectedDifficulty === "all" ? "bg-foreground text-background" : "bg-muted/50 border-border hover:bg-muted"}`}
            >
              All ({questions.length})
            </button>
            {(["easy", "medium", "hard"] as const).map(d => {
              const config = difficultyConfig[d];
              const count = difficultyCounts[d];
              if (count === 0) return null;
              const Icon = config.icon;
              return (
                <button
                  key={d}
                  onClick={() => switchDifficulty(d)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${selectedDifficulty === d ? config.activeBg : config.bg}`}
                >
                  <Icon className="w-3 h-3" />
                  {config.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <Badge variant="secondary" className="bg-secondary/10 text-secondary border-none">
            Question {currentIndex + 1} of {activeQuestions.length}
          </Badge>
          <div className="flex items-center gap-3">
            {currentQ.difficulty && (
              <span className={`text-xs font-semibold ${difficultyConfig[currentQ.difficulty].color}`}>
                {difficultyConfig[currentQ.difficulty].label}
              </span>
            )}
            <span className="text-sm font-medium text-muted-foreground">
              Score: {score}
            </span>
          </div>
        </div>
        <Progress value={progressPercent} className="h-2 bg-muted" />
      </CardHeader>
      
      <CardContent className="space-y-6">
        <h4 className="text-xl font-semibold text-foreground leading-tight">
          {currentQ.question}
        </h4>

        {currentQ.hint && !isAnswered && (
          <div>
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-2 text-sm text-yellow-500 hover:text-yellow-400 transition-colors"
            >
              <Lightbulb className={`w-4 h-4 ${showHint ? "fill-yellow-500/30" : ""}`} />
              {showHint ? "Hide Hint" : "Need a hint?"}
            </button>
            {showHint && (
              <div className="mt-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-sm text-yellow-200/80 animate-in slide-in-from-top-1 fade-in">
                💡 {currentQ.hint}
              </div>
            )}
          </div>
        )}
        
        <div className="grid grid-cols-1 gap-3">
          {currentQ.options.map((option, index) => {
            const isCorrect = isAnswered && index === currentQ.correctIndex;
            const isWrongSelected = isAnswered && index === selectedOption && index !== currentQ.correctIndex;

            let buttonVariant: "outline" | "default" | "destructive" = "outline";
            if (isAnswered) {
              if (index === currentQ.correctIndex) buttonVariant = "default";
              else if (index === selectedOption) buttonVariant = "destructive";
            }

            return (
              <Button
                key={index}
                variant={buttonVariant}
                className={`justify-start h-auto min-h-12 py-3 px-4 text-left whitespace-normal font-normal text-base transition-all duration-300
                  ${!isAnswered ? 'hover:border-primary/50 hover:bg-primary/5 hover-elevate' : ''}
                  ${isCorrect ? 'bg-success/20 border-success text-success-foreground hover:bg-success/20 neon-glow-green' : ''}
                  ${isWrongSelected ? 'bg-destructive/10 border-destructive hover:bg-destructive/10' : ''}
                  ${isAnswered && !isCorrect && !isWrongSelected ? 'opacity-50 grayscale' : ''}
                `}
                onClick={() => handleSelect(index)}
                disabled={isAnswered}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold
                    ${!isAnswered ? 'border-muted-foreground/30' : 'border-transparent'}
                    ${isCorrect ? 'bg-success text-white' : ''}
                    ${isWrongSelected ? 'bg-destructive text-white' : ''}
                    ${isAnswered && !isCorrect && !isWrongSelected ? 'bg-muted' : ''}
                  `}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="flex-1">{option}</span>
                  {isAnswered && (isCorrect || isWrongSelected) && (
                    isCorrect
                      ? <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-success" />
                      : <XCircle className="w-5 h-5 flex-shrink-0 text-white" />
                  )}
                </div>
              </Button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20 animate-in slide-in-from-bottom-2 fade-in">
            <h5 className="font-semibold text-primary mb-1">Explanation</h5>
            <p className="text-muted-foreground text-sm leading-relaxed">{currentQ.explanation}</p>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between pt-2 border-t mt-4 bg-muted/20">
        <div className="flex gap-2">
          {onGenerateMore && (
            <Button onClick={onGenerateMore} disabled={isGenerating} variant="ghost" size="sm" className="gap-1 text-xs text-secondary">
              <Sparkles className="w-3.5 h-3.5" />
              {isGenerating ? "..." : "AI Quiz"}
            </Button>
          )}
        </div>
        <Button 
          onClick={handleNext} 
          disabled={!isAnswered}
          className="min-w-[120px] gap-2 hover-elevate"
        >
          {currentIndex < activeQuestions.length - 1 ? "Next Question" : "Finish Quiz"}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
