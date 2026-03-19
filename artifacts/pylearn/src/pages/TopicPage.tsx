import { useEffect, useState, useCallback } from "react";
import { useRoute } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, ChevronLeft, ChevronRight, BookOpen, Video, Code2, Award, AlertTriangle, Lightbulb, Sparkles, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CodeRunner } from "@/components/code/CodeRunner";
import { RunnableCode } from "@/components/code/RunnableCode";
import { QuizComponent } from "@/components/quiz/QuizComponent";
import type { QuizQuestion } from "@/components/quiz/QuizComponent";
import { AiHelper } from "@/components/ai/AiHelper";
import { topicData } from "@/data/topicContent";
import { useListTopics, useGetTopicProgress, useUpdateTopicProgress, getGetTopicProgressQueryKey } from "@workspace/api-client-react";
import { useAiSettings } from "@/lib/useAiSettings";

const API_BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/").replace(/\/$/, "");

export default function TopicPage() {
  const [, params] = useRoute("/topic/:slug");
  const slug = params?.slug || "";
  
  const { data: topics, isLoading: topicsLoading } = useListTopics();
  const { data: progress } = useGetTopicProgress(slug, { query: { queryKey: getGetTopicProgressQueryKey(slug), enabled: !!slug } });
  const updateProgress = useUpdateTopicProgress();
  const { hasAi } = useAiSettings();

  const content = topicData[slug];
  const topicMeta = topics?.find(t => t.slug === slug);

  const [aiQuestions, setAiQuestions] = useState<QuizQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [showAiHelper, setShowAiHelper] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const interval = setInterval(() => {
      updateProgress.mutate({
        topicSlug: slug,
        data: { timeSpentSeconds: 10 }
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [slug]);

  useEffect(() => {
    setAiQuestions([]);
    setShowAiHelper(false);
  }, [slug]);

  const generateMoreQuestions = useCallback(async () => {
    if (!content) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/ai/generate-quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          topicSlug: slug,
          topicTitle: topicMeta?.title || slug,
          existingQuestions: content.quiz.map(q => q.question),
          count: 5
        })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Failed to generate" })) as { error?: string };
        const errMsg = errData.error || "Failed to generate questions";
        setGenerationError(errMsg);
        throw new Error(errMsg);
      }
      const data = await res.json() as { questions: QuizQuestion[] };
      setAiQuestions(prev => [...prev, ...data.questions]);
      setGenerationError(null);
    } catch {
      /* error already set above */
    } finally {
      setIsGenerating(false);
    }
  }, [slug, content, topicMeta]);

  if (topicsLoading) {
    return (
      <div className="container max-w-4xl mx-auto p-6 space-y-8 animate-pulse">
        <Skeleton className="h-10 w-3/4 rounded-lg" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (!content || !topicMeta) {
    return (
      <div className="container max-w-4xl mx-auto p-6 flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
        <AlertTriangle className="w-12 h-12 text-destructive opacity-70" />
        <h2 className="text-2xl font-bold">Topic not found</h2>
        <p className="text-muted-foreground">
          The topic <code className="bg-muted px-1.5 py-0.5 rounded text-sm">{slug}</code> does not exist.
        </p>
        <Button asChild variant="outline">
          <a href="/">Back to Dashboard</a>
        </Button>
      </div>
    );
  }

  const currentIndex = topics?.findIndex(t => t.slug === slug) ?? -1;
  const prevTopic = currentIndex > 0 ? topics?.[currentIndex - 1] : null;
  const nextTopic = currentIndex < (topics?.length || 0) - 1 ? topics?.[currentIndex + 1] : null;

  const allQuestions: QuizQuestion[] = [...content.quiz, ...aiQuestions];

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 pb-24">
      <motion.div 
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-primary mb-3">
          <BookOpen className="w-4 h-4" />
          <span>{topicMeta.category}</span>
          <span className="text-muted-foreground/40">·</span>
          <span className="text-muted-foreground text-xs">Topic {currentIndex + 1} of {topics?.length || 15}</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-foreground">
            {topicMeta.title}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            {hasAi && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAiHelper(!showAiHelper)}
                className="gap-1.5 text-secondary hover:text-secondary hover:bg-secondary/10 rounded-full"
              >
                <Bot className="w-4 h-4" />
                AI Help
              </Button>
            )}
            {progress?.completed && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success border border-success/20 neon-glow-green">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold text-sm">Completed</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {showAiHelper && hasAi && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-8">
          <AiHelper topicSlug={slug} topicTitle={topicMeta.title} />
        </motion.div>
      )}

      <Tabs defaultValue="lesson" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-8 h-12 bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="lesson" className="rounded-lg font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm gap-2">
            <BookOpen className="w-4 h-4" /> Lesson
          </TabsTrigger>
          <TabsTrigger value="practice" className="rounded-lg font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm gap-2">
            <Code2 className="w-4 h-4" /> Practice
          </TabsTrigger>
          <TabsTrigger value="quiz" className="rounded-lg font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm gap-2">
            <Award className="w-4 h-4" /> Quiz
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lesson" className="space-y-10 focus-visible:outline-none focus-visible:ring-0">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            {content.videoUrl && (
              <div className="w-full aspect-video rounded-2xl overflow-hidden border border-border/50 shadow-xl bg-black mb-10 neon-glow">
                <iframe 
                  width="100%" 
                  height="100%" 
                  src={content.videoUrl} 
                  title="YouTube video player" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            )}

            <div className="prose prose-lg dark:prose-invert max-w-none">
              {content.explanation.map((para, i) => (
                <p key={i} className="text-lg leading-relaxed text-muted-foreground">{para}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 mt-10">
              {content.codeExamples.map((ex, i) => (
                <RunnableCode key={i} code={ex.code} title={ex.title} description={ex.description} />
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
              <Card className="border-primary/20 bg-primary/5 shadow-none rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-primary mb-4 font-display">
                    <Lightbulb className="w-5 h-5" /> Key Takeaways
                  </h3>
                  <ul className="space-y-3">
                    {content.keyPoints.map((kp, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        {kp}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-destructive/20 bg-destructive/5 shadow-none rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-destructive mb-4 font-display">
                    <AlertTriangle className="w-5 h-5" /> Common Mistakes
                  </h3>
                  <ul className="space-y-4">
                    {content.commonMistakes.map((cm, i) => (
                      <li key={i} className="text-sm">
                        <div className="font-semibold text-foreground/90 line-through decoration-destructive/50">
                          {cm.mistake}
                        </div>
                        <div className="text-success mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {cm.fix}
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="practice" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/20">
              <h3 className="text-xl font-bold font-display gradient-text mb-2">Try it yourself!</h3>
              <p className="text-foreground/80">{content.workedExample.problem}</p>
            </div>
            <CodeRunner initialCode={`# ${content.workedExample.title}\n# Write your code below:\n\n`} height="h-[450px]" />
            
            <details className="mt-8 group cursor-pointer">
              <summary className="font-medium text-muted-foreground hover:text-foreground transition-colors p-4 rounded-xl border bg-card list-none flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  Stuck? Click here to see a solution
                </span>
                <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
              </summary>
              <div className="p-6 mt-2 rounded-xl bg-card border">
                <p className="mb-4 text-sm text-muted-foreground">{content.workedExample.solution}</p>
                <RunnableCode code={content.workedExample.code} />
              </div>
            </details>

            {hasAi && (
              <div className="mt-8 p-6 rounded-2xl border border-secondary/20 bg-secondary/5">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-secondary" />
                  <h3 className="font-bold font-display text-secondary">AI Code Review</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Write your solution above, then ask the AI to review and grade your code.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAiHelper(true)}
                  className="gap-2 border-secondary/30 hover:bg-secondary/10 text-secondary"
                >
                  <Bot className="w-4 h-4" />
                  Open AI Assistant
                </Button>
              </div>
            )}
          </motion.div>
        </TabsContent>

        <TabsContent value="quiz" className="focus-visible:outline-none focus-visible:ring-0">
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            {aiQuestions.length > 0 && (
              <div className="mb-4 flex items-center gap-2 text-sm text-secondary">
                <Sparkles className="w-4 h-4" />
                <span>{aiQuestions.length} AI-generated questions added</span>
              </div>
            )}
            {generationError && (
              <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>{generationError}</p>
                  <button type="button" onClick={() => setGenerationError(null)} className="text-xs underline mt-1 opacity-80 hover:opacity-100">Dismiss</button>
                </div>
              </div>
            )}
            <QuizComponent 
              topicSlug={slug} 
              questions={allQuestions}
              onGenerateMore={hasAi ? generateMoreQuestions : undefined}
              isGenerating={isGenerating}
            />
          </motion.div>
        </TabsContent>
      </Tabs>

      <div className="mt-16 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
        {prevTopic ? (
          <Button variant="outline" className="w-full sm:w-auto h-12 rounded-xl border-border/60 hover-elevate" asChild>
            <a href={`/topic/${prevTopic.slug}`}>
              <ChevronLeft className="mr-2 w-4 h-4" /> 
              <div className="flex flex-col items-start">
                <span className="text-[10px] uppercase text-muted-foreground leading-none mb-1">Previous</span>
                <span className="truncate max-w-[150px]">{prevTopic.title}</span>
              </div>
            </a>
          </Button>
        ) : <div className="hidden sm:block"></div>}

        {nextTopic && (
          <Button className="w-full sm:w-auto h-12 rounded-xl hover-elevate ml-auto" asChild>
            <a href={`/topic/${nextTopic.slug}`}>
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase text-primary-foreground/70 leading-none mb-1">Up Next</span>
                <span className="truncate max-w-[150px]">{nextTopic.title}</span>
              </div>
              <ChevronRight className="ml-2 w-4 h-4" /> 
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
