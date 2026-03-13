
"use client"

import { useState, useEffect } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { ThemeCustomizer } from "@/components/ThemeCustomizer";
import { CoffeeSupport } from "@/components/CoffeeSupport";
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
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 transition-colors duration-300">
      <main className={`flex-1 flex flex-col items-center justify-center px-4 md:px-6 transition-all duration-500 ${isFocusMode ? 'py-0' : 'py-8'}`}>
        <div className={`w-full max-w-2xl flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'justify-center flex-1' : 'gap-8'}`}>
          
          {!isFocusMode && (
            <header className="w-full flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-700">
              <Clock />
              <div className="flex items-center gap-2">
                <ThemeCustomizer />
              </div>
            </header>
          )}

          <section className="w-full">
            <FocusTimer 
              isFocusMode={isFocusMode} 
              onToggleFocusMode={toggleFocusMode} 
            />
          </section>

          {!isFocusMode && (
            <section className="w-full max-w-lg space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
              <Accordion type="single" collapsible className="w-full bg-card/40 rounded-2xl border shadow-sm overflow-hidden">
                <AccordionItem value="item-1" className="border-b px-4">
                  <AccordionTrigger className="hover:no-underline font-headline font-bold text-sm">How do I use this?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                    Set your focus minutes, start the timer, and optionally toggle "Wake Screen" to keep your device active while you work.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-b px-4">
                  <AccordionTrigger className="hover:no-underline font-headline font-bold text-sm">Why doesn’t my screen stay awake?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                    Ensure your browser supports the Wake Lock API and that you have granted permissions when prompted.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3" className="px-4 border-none">
                  <AccordionTrigger className="hover:no-underline font-headline font-bold text-sm">How do I reset my stats?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                    Your session counts are stored in your browser's local storage. You can reset the current timer using the reset button.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>
          )}
        </div>
      </main>

      {!isFocusMode && (
        <footer className="w-full py-6 text-center mt-auto border-t bg-card/5">
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.3em] font-black">
            &copy; {mounted ? new Date().getFullYear() : "2025"} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
          </p>
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </div>
  );
}
