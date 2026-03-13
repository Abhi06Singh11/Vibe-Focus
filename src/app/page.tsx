
"use client"

import { useState, useEffect } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { Settings } from "@/components/Settings";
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
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/30 transition-colors duration-1000 ease-in-out">
      <main className={`flex-1 flex flex-col items-center justify-center px-4 md:px-6 transition-all duration-1000 ease-in-out ${isFocusMode ? 'py-0' : 'py-8'}`}>
        <div className={`w-full max-w-2xl flex flex-col items-center transition-all duration-1000 ease-in-out ${isFocusMode ? 'justify-center flex-1 scale-100 opacity-100' : 'gap-10 opacity-100'}`}>
          
          {!isFocusMode && (
            <header className="w-full flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-1000 bg-card/30 p-4 rounded-3xl border-2 border-dashed border-primary/20 backdrop-blur-sm shadow-sm">
              <Clock />
              <Settings />
            </header>
          )}

          <section className={`w-full transition-all duration-1000 ease-in-out ${isFocusMode ? 'scale-105' : 'scale-100'}`}>
            <FocusTimer 
              isFocusMode={isFocusMode} 
              onToggleFocusMode={toggleFocusMode} 
            />
          </section>

          {!isFocusMode && (
            <section className="w-full max-w-lg space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
              <Accordion type="single" collapsible className="w-full bg-card/50 rounded-3xl border-2 shadow-lg overflow-hidden backdrop-blur-sm">
                <AccordionItem value="item-1" className="border-b-2 px-6 hover:bg-primary/5 transition-colors">
                  <AccordionTrigger className="hover:no-underline font-headline font-black text-sm uppercase tracking-widest">How do I use this?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-6 font-medium">
                    Set your focus minutes, start the timer, and optionally toggle "Wake Screen" to keep your device active while you work.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-b-2 px-6 hover:bg-primary/5 transition-colors">
                  <AccordionTrigger className="hover:no-underline font-headline font-black text-sm uppercase tracking-widest">Why doesn’t my screen stay awake?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-6 font-medium">
                    Ensure your browser supports the Wake Lock API and that you have granted permissions when prompted.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3" className="px-6 border-none hover:bg-primary/5 transition-colors">
                  <AccordionTrigger className="hover:no-underline font-headline font-black text-sm uppercase tracking-widest">How do I reset my stats?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-6 font-medium">
                    Your session counts are stored in your browser's local storage. You can reset the current timer using the reset button.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>
          )}
        </div>
      </main>

      {!isFocusMode && (
        <footer className="w-full py-6 text-center mt-auto border-t-2 bg-card/20 backdrop-blur-md">
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.4em] font-black opacity-80">
            &copy; {mounted ? new Date().getFullYear() : "2025"} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
          </p>
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </div>
  );
}
