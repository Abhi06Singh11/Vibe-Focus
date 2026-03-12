"use client"

import { useState, useEffect } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { FocusStats } from "@/components/FocusStats";
import { ThemeCustomizer } from "@/components/ThemeCustomizer";
import { CoffeeSupport } from "@/components/CoffeeSupport";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Toaster } from "@/components/ui/toaster";

export default function Home() {
  const [isFocusMode, setIsFocusMode] = useState(false);

  const toggleFocusMode = async (reason?: string) => {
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

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFocusMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      <main className={`flex-1 flex flex-col items-center px-4 md:px-8 lg:px-12 transition-all duration-500 ${isFocusMode ? 'pt-0' : 'pt-8 md:pt-12'}`}>
        <div className={`w-full max-w-5xl flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'justify-center flex-1' : 'gap-10'}`}>
          
          {!isFocusMode && (
            <header className="w-full max-w-3xl flex justify-between items-center bg-card/40 backdrop-blur-xl p-5 rounded-[2rem] border shadow-sm animate-in fade-in slide-in-from-top-4 duration-700">
              <Clock />
              <div className="flex items-center gap-3">
                <ThemeCustomizer />
              </div>
            </header>
          )}

          <section className={`w-full flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'h-full' : ''}`}>
            <div className={`w-full grid ${!isFocusMode ? 'grid-cols-1 lg:grid-cols-3 gap-10' : 'grid-cols-1'}`}>
              <div className={`${!isFocusMode ? 'lg:col-span-2' : ''} w-full`}>
                <FocusTimer isFocusMode={isFocusMode} onToggleFocusMode={toggleFocusMode} />
              </div>

              {!isFocusMode && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-6 duration-1000 delay-200">
                  <FocusStats />
                  
                  <div className="space-y-4">
                    <h2 className="font-headline text-xs font-black px-2 uppercase tracking-[0.3em] text-muted-foreground/60">Resources</h2>
                    <Accordion type="single" collapsible className="w-full bg-card/30 rounded-[2rem] overflow-hidden border shadow-sm">
                      <AccordionItem value="item-1" className="border-b border-border/50 px-5">
                        <AccordionTrigger className="hover:no-underline text-sm font-bold py-5">How it works</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-5">
                          Set your custom work and break intervals directly on the dashboard. Enter Focus Mode to hide distractions and maintain peak performance.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="item-2" className="border-b border-border/50 px-5">
                        <AccordionTrigger className="hover:no-underline text-sm font-bold py-5">Deep Work Mode</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-5">
                          Focus Mode activates browser full-screen and simplifies the UI to keep your eyes on the clock and your tasks.
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="item-3" className="px-5 border-none">
                        <AccordionTrigger className="hover:no-underline text-sm font-bold py-5">Local Privacy</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-5">
                          Your session data and tasks are stored locally. No servers, no tracking, just you and your productivity.
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {!isFocusMode && (
        <footer className="w-full py-8 border-t bg-card/10 text-center">
          <p className="text-muted-foreground text-[11px] uppercase tracking-[0.25em] font-black">
            &copy; {new Date().getFullYear()} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
          </p>
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </div>
  );
}
