import { Link } from "wouter";
import { motion } from "framer-motion";
import { BookOpen, Code2, Trophy, Clock, ArrowRight, PlayCircle, Star, CheckCircle2, Sparkles, Flame, Zap, Brain, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useListTopics, useGetProgress } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

const categoryIcons: Record<string, React.ReactNode> = {
  "Fundamentals": <Code2 className="w-4 h-4" />,
  "Data & Variables": <Zap className="w-4 h-4" />,
  "Control Flow": <Target className="w-4 h-4" />,
  "Data Structures": <BookOpen className="w-4 h-4" />,
  "Advanced": <Brain className="w-4 h-4" />,
  "Algorithms": <Sparkles className="w-4 h-4" />,
  "Exam Prep": <Star className="w-4 h-4" />,
};

export default function Home() {
  const { data: topics, isLoading: topicsLoading } = useListTopics();
  const { data: progress, isLoading: progressLoading } = useGetProgress();

  const completedCount = progress?.completedTopics || 0;
  const totalCount = progress?.totalTopics || 15;
  const percentComplete = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  
  const timeHours = Math.floor((progress?.totalTimeSpentSeconds || 0) / 3600);
  const timeMins = Math.floor(((progress?.totalTimeSpentSeconds || 0) % 3600) / 60);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20, scale: 0.97 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" as const } }
  };

  return (
    <div className="flex flex-col min-h-full pb-20">
      <div className="relative overflow-hidden pt-16 pb-24 lg:pt-20 lg:pb-32">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-secondary/5 to-transparent"></div>
          <div className="absolute top-10 left-1/6 w-[500px] h-[500px] bg-primary/12 rounded-full blur-[150px] glow-pulse"></div>
          <div className="absolute bottom-0 right-1/5 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[120px] glow-pulse" style={{ animationDelay: "1.5s" }}></div>
          <div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] bg-accent/8 rounded-full blur-[100px] glow-pulse" style={{ animationDelay: "3s" }}></div>
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
        </div>
        
        <div className="container relative z-10 px-4 md:px-6 mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary mb-6 border border-primary/20 font-medium text-sm neon-glow"
              >
                <Star className="w-4 h-4 fill-primary" />
                <span>GCSE Computer Science — OCR J277</span>
                <Sparkles className="w-3.5 h-3.5" />
              </motion.div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-extrabold tracking-tight text-foreground leading-[1.1] mb-6">
                Master Python.<br/>
                <span className="gradient-text">
                  Ace Your Exams.
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-lg">
                Interactive lessons, live code execution, AI-powered quizzes, and exam-style practice — built for UK GCSE students.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/topic/variables-data-types">
                  <Button size="lg" className="h-14 px-8 text-base font-semibold rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-1 transition-all bg-gradient-to-r from-primary to-primary/80 animate-gradient-shift">
                    Start Learning <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/playground">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base font-semibold rounded-full border-primary/30 bg-background/50 backdrop-blur-sm hover:bg-primary/10 hover:border-primary/50 hover:-translate-y-0.5 transition-all">
                    <Code2 className="mr-2 w-5 h-5" /> Python Sandbox
                  </Button>
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.85 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:flex justify-center"
            >
              <div className="relative w-full max-w-sm aspect-square">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/25 to-secondary/25 rounded-full blur-3xl glow-pulse"></div>
                <div className="absolute inset-4 bg-gradient-to-bl from-secondary/15 to-accent/15 rounded-full blur-2xl glow-pulse" style={{ animationDelay: "1.5s" }}></div>
                <img 
                  src={`${import.meta.env.BASE_URL}images/logo-icon.png`} 
                  alt="PyLearn" 
                  className="relative z-10 w-full h-full object-contain drop-shadow-2xl animate-float"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-6 mx-auto max-w-6xl -mt-8 relative z-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16"
        >
          {progressLoading ? (
            [1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)
          ) : (
            <>
              <Card className="glass card-shine rounded-2xl overflow-hidden group hover:neon-glow transition-all duration-500">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Topics Completed</p>
                    <div className="flex items-end justify-between">
                      <h3 className="text-3xl font-bold font-display">{completedCount}<span className="text-lg text-muted-foreground">/{totalCount}</span></h3>
                      <span className="text-xs font-bold text-primary">{Math.round(percentComplete)}%</span>
                    </div>
                    <Progress value={percentComplete} className="h-1.5 mt-2 bg-muted/50" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass card-shine rounded-2xl overflow-hidden group hover:neon-glow-purple transition-all duration-500">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary/20 to-secondary/5 flex items-center justify-center text-secondary shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Clock className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Time Learning</p>
                    <h3 className="text-3xl font-bold font-display">
                      {timeHours > 0 ? `${timeHours}h ` : ''}{timeMins}m
                    </h3>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass card-shine rounded-2xl overflow-hidden group hover:neon-glow-green transition-all duration-500">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center text-accent shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Trophy className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Best Quiz Score</p>
                    <h3 className="text-3xl font-bold font-display">
                      {progress?.overallBestScore !== null && progress?.overallBestScore !== undefined 
                        ? <>{progress.overallBestScore}<span className="text-lg text-muted-foreground">/5</span></>
                        : <span className="text-muted-foreground">—</span>}
                    </h3>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </motion.div>

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display font-bold">Course Curriculum</h2>
            <p className="text-muted-foreground mt-1">
              {totalCount} topics covering the full GCSE Python syllabus
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/15">
            <Flame className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">{completedCount} of {totalCount} done</span>
          </div>
        </div>

        {topicsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-52 rounded-2xl" />)}
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {topics?.map((topic, idx) => {
              const topicProg = progress?.topicProgress.find(tp => tp.topicSlug === topic.slug);
              const isCompleted = topicProg?.completed;
              const hasStarted = topicProg && topicProg.timeSpentSeconds > 0;
              const catIcon = categoryIcons[topic.category] || <BookOpen className="w-4 h-4" />;

              return (
                <motion.div key={topic.id} variants={item}>
                  <Link href={`/topic/${topic.slug}`}>
                    <Card className={`group h-full cursor-pointer rounded-2xl transition-all duration-300 overflow-hidden flex flex-col hover-elevate card-shine
                      ${isCompleted 
                        ? 'border-success/30 hover:border-success/50 hover:neon-glow-green bg-card/60' 
                        : hasStarted
                          ? 'border-primary/20 hover:border-primary/50 hover:neon-glow bg-card'
                          : 'border-border/50 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 bg-card'
                      }`}>
                      <div className={`h-1.5 w-full ${isCompleted ? 'bg-gradient-to-r from-success to-accent' : hasStarted ? 'bg-gradient-to-r from-primary to-secondary' : 'bg-muted/50'}`} />
                      <CardContent className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground inline-flex items-center gap-1.5">
                            {catIcon}
                            {topic.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-muted-foreground/50">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {isCompleted && (
                              <div className="bg-success/20 text-success p-1 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>
                        </div>
                        <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {topic.title}
                        </h3>
                        <div className="mt-auto pt-5 flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                            {topicProg?.bestQuizScore !== null && topicProg?.bestQuizScore !== undefined ? (
                              <>
                                <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                                <span>{topicProg.bestQuizScore}/5</span>
                              </>
                            ) : (
                              <>
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>{hasStarted ? 'Continue' : 'Start'}</span>
                              </>
                            )}
                          </div>
                          <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20">
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
