"use client"

import { useState, useEffect } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { Settings } from "@/components/Settings";
import { CoffeeSupport } from "@/components/CoffeeSupport";
import { TaskList } from "@/components/TaskList";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Toaster } from "@/components/ui/toaster";

export default function Home() {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFocusMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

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
      <main className={`flex-1 flex flex-col items-center justify-center px-4 md:px-6 transition-all duration-1000 ease-in-out ${isFocusMode ? 'py-0' : 'py-8'}`}>
        
        <div className={`w-full max-w-6xl flex flex-col items-center transition-all duration-1000 ease-in-out ${isFocusMode ? 'justify-center flex-1' : 'gap-8'}`}>
          
          {!isFocusMode && (
            <header className="w-full max-w-2xl flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-1000 bg-card/30 p-4 rounded-[2rem] border-2 border-dashed border-primary/20 backdrop-blur-md shadow-sm">
              <Clock />
              <Settings />
            </header>
          )}

          <div className={`w-full flex flex-col lg:flex-row items-center lg:items-stretch justify-center transition-all duration-1000 ease-in-out ${isFocusMode ? 'gap-16 flex-col' : 'gap-6'}`}>
            <section className={isFocusMode ? 'w-full flex justify-center' : 'w-full lg:w-auto flex justify-center'}>
              <FocusTimer 
                isFocusMode={isFocusMode} 
                onToggleFocusMode={toggleFocusMode} 
              />
            </section>

            <section className={isFocusMode ? 'w-full flex justify-center' : 'w-full lg:w-[320px] shrink-0'}>
              <TaskList isFocusMode={isFocusMode} />
            </section>
          </div>

          {!isFocusMode && (
            <section className="w-full max-w-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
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
        <footer className="w-full py-4 text-center mt-auto border-t-2 bg-card/20 backdrop-blur-md">
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.5em] font-black opacity-70">
            &copy; {mounted ? new Date().getFullYear() : "2025"} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
          </p>
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </div>
  );
}
