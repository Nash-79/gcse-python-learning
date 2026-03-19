import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/lib/theme";

import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import TopicPage from "@/pages/TopicPage";
import Playground from "@/pages/Playground";
import Settings from "@/pages/Settings";

import { AppSidebar } from "@/components/layout/AppSidebar";
import { Header } from "@/components/layout/Header";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/topic/:slug" component={TopicPage} />
      <Route path="/playground" component={Playground} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const sidebarStyle = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="pylearn-theme">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <SidebarProvider style={sidebarStyle}>
              <div className="flex h-screen w-full overflow-hidden bg-background">
                <AppSidebar />
                <div className="flex flex-col flex-1 min-w-0">
                  <Header />
                  <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth">
                    <Router />
                  </main>
                  <footer className="shrink-0 border-t border-border/50 bg-muted/20 px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
                    <span>PyLearn — GCSE Computer Science Revision</span>
                    <span>AQA &amp; OCR syllabus · Master Python. Ace Your Exams.</span>
                  </footer>
                </div>
              </div>
            </SidebarProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
