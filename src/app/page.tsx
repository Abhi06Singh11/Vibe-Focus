"use client"

import { useState, useEffect, useCallback, useRef } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { Settings, ThemeToggle } from "@/components/Settings";
import { CoffeeSupport } from "@/components/CoffeeSupport";
import { TaskList } from "@/components/TaskList";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Toaster } from "@/components/ui/toaster";
import { Preloader } from "@/components/Preloader";

export default function Home() {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const headerTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetHeaderTimer = useCallback(() => {
    setIsHeaderVisible(true);
    if (headerTimeoutRef.current) clearTimeout(headerTimeoutRef.current);
    headerTimeoutRef.current = setTimeout(() => {
      // Only hide if we've scrolled down a bit
      if (!isFocusMode && window.scrollY > 100) {
        setIsHeaderVisible(false);
      }
    }, 4000); // 4 seconds of inactivity
  }, [isFocusMode]);

  useEffect(() => {
    setMounted(true);
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFocusMode(false);
      }
    };

    const handleScroll = () => {
      // Show header on scroll up, hide on scroll down past threshold
      if (window.scrollY < 50) {
        setIsHeaderVisible(true);
      } else {
        resetHeaderTimer();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('scroll', handleScroll);

    // Header activity tracking
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart'];
    const activityHandler = () => resetHeaderTimer();

    if (!isFocusMode) {
      events.forEach(e => window.addEventListener(e, activityHandler));
      resetHeaderTimer();
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('scroll', handleScroll);
      events.forEach(e => window.removeEventListener(e, activityHandler));
      if (headerTimeoutRef.current) clearTimeout(headerTimeoutRef.current);
    };
  }, [isFocusMode, resetHeaderTimer]);

  const toggleFocusMode = async () => {
    if (!isFocusMode) {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        setIsFocusMode(true);
      } catch (err) {
        setIsFocusMode(true); 
      }
    } else {
      if (document.exitFullscreen && document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFocusMode(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/30 transition-colors duration-1000 ease-in-out">
      <Preloader />
      
      {/* 100% Width Fixed Top Header Bar */}
      {!isFocusMode && (
        <header className={`fixed top-0 left-0 z-50 w-full flex items-center justify-between px-8 py-6 border-b-2 bg-card/60 backdrop-blur-md transition-transform duration-500 ease-in-out ${isHeaderVisible ? 'translate-y-0' : '-translate-y-full'} animate-in fade-in slide-in-from-top-4 duration-1000`}>
          <div className="flex-1 flex justify-start">
            {/* Area 6: Time/Date Section */}
            <Clock />
          </div>
          <div className="flex items-center gap-6">
            {/* Area 2: Day/Night Mode Toggle */}
            <ThemeToggle />
            {/* Area 1: Settings Icon */}
            <Settings />
          </div>
        </header>
      )}

      <main className={`flex-1 flex flex-col items-center px-4 md:px-8 transition-all duration-1000 ease-in-out ${isFocusMode ? 'justify-center' : 'py-8 pt-28'}`}>
        
        <div className={`w-full max-w-[1400px] flex flex-col items-center transition-all duration-1000 ease-in-out ${isFocusMode ? 'justify-center flex-1' : 'gap-10'}`}>
          
          {/* Side-by-Side Content Area with Precision Ratios */}
          <div className={`w-full flex flex-col lg:flex-row items-stretch justify-center transition-all duration-1000 ease-in-out ${isFocusMode ? 'gap-16 flex-col' : 'gap-8'}`}>
            
            {/* Area 4: Main Card (Timer) - Occupies 60% (1.5 units) */}
            <section className={isFocusMode ? 'w-full flex justify-center' : 'w-full lg:flex-[1.5] min-w-0 flex items-center justify-center'}>
              <FocusTimer 
                isFocusMode={isFocusMode} 
                onToggleFocusMode={toggleFocusMode} 
              />
            </section>

            {/* Area 3: Task Manager - Occupies 40% (1 unit) */}
            <section className={isFocusMode ? 'w-full flex justify-center' : 'w-full lg:flex-1 min-w-0 flex items-center justify-center'}>
              <TaskList isFocusMode={isFocusMode} />
            </section>
          </div>

          {!isFocusMode && (
            <section className="w-full max-w-4xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200 mt-10">
              <Accordion type="single" collapsible className="w-full bg-card/50 rounded-[2rem] border-2 shadow-lg overflow-hidden backdrop-blur-md">
                <AccordionItem value="item-1" className="border-b-2 px-8 hover:bg-primary/5 transition-colors">
                  <AccordionTrigger className="hover:no-underline font-headline font-black text-[10px] uppercase tracking-widest py-4">HOW DO I USE THIS?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-6 font-medium">
                    Set your focus minutes, start the timer, and optionally toggle "Wake Screen" to keep your device active while you work. Use the Task Manager on the right to track your progress and stay focused on a single goal.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-b-2 px-8 hover:bg-primary/5 transition-colors">
                  <AccordionTrigger className="hover:no-underline font-headline font-black text-[10px] uppercase tracking-widest py-4">WHY LOOP MODE?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-6 font-medium">
                    Loop Mode allows you to automate your productivity cycles. Set a total goal time and interval, and the app will handle the rest, alternating between work and breaks.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>
          )}
        </div>
      </main>

      {!isFocusMode && (
        <footer className="w-full py-8 text-center mt-auto border-t-2 bg-card/20 backdrop-blur-md flex flex-col items-center gap-2">
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.5em] font-black opacity-70">
            &copy; {mounted ? new Date().getFullYear() : "2025"} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
          </p>
          <p className="text-muted-foreground/50 text-[11px] font-medium tracking-wider">
            Website developed by <a href="https://mybestguide.in" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline decoration-dotted underline-offset-2 font-bold">mybestguide</a> — Your trusted development service provider.
          </p>
        </footer>
      )}

      {/* Area 5: Coffee Button */}
      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </div>
  );
}
