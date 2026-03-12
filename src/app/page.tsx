"use client"

import { useState, useEffect } from "react";
import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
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
        console.error("Fullscreen error:", err);
        setIsFocusMode(true); // Still enter focus mode UI-wise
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
    <main className={`min-h-screen flex flex-col items-center px-4 md:px-8 lg:px-12 overflow-x-hidden transition-all duration-500 ${isFocusMode ? 'bg-background pt-0' : 'pt-4 md:pt-8 lg:pt-12'}`}>
      <div className={`w-full max-w-2xl flex flex-col items-center flex-1 transition-all duration-500 ${isFocusMode ? 'justify-center gap-0' : 'gap-6 md:gap-8'}`}>
        
        {!isFocusMode && (
          <header className="w-full flex justify-between items-center bg-card/50 backdrop-blur-md p-4 rounded-2xl border shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
            <Clock />
            <div className="flex gap-2">
              <ThemeCustomizer />
            </div>
          </header>
        )}

        <section className={`w-full flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'gap-0' : 'gap-8'}`}>
          <Card className={`w-full overflow-hidden transition-all duration-500 ${isFocusMode ? 'border-none shadow-none bg-transparent' : 'border-none shadow-2xl bg-card'}`}>
            <CardContent className={`flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'p-0 gap-0' : 'p-8 md:p-12 gap-10'}`}>
              {!isFocusMode && (
                <div className="text-center space-y-2">
                  <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">Vibe Focus</h1>
                  <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                    Fine-tune your concentration with tailored work sessions.
                  </p>
                </div>
              )}
              
              <FocusTimer isFocusMode={isFocusMode} onToggleFocusMode={toggleFocusMode} />
            </CardContent>
          </Card>

          {!isFocusMode && (
            <div className="w-full max-w-lg space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="font-headline text-xl font-bold px-1">Common Questions</h2>
              <Accordion type="single" collapsible className="w-full bg-card/30 rounded-xl overflow-hidden">
                <AccordionItem value="item-1" className="border-b px-4">
                  <AccordionTrigger className="hover:no-underline">How do I use this?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Set your target focus minutes, hit start, and let the timer guide your deep work session. 
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-b px-4">
                  <AccordionTrigger className="hover:no-underline">Why keep the screen awake?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Enabling Wake Lock prevents your monitor from sleeping during your session, keeping your visual progress front and center to maintain focus momentum.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3" className="px-4 border-none">
                  <AccordionTrigger className="hover:no-underline">How are stats stored?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    All session data is stored locally in your browser (LocalStorage). We don't track you or store your productivity data on any external servers.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </section>
      </div>

      {!isFocusMode && (
        <footer className="w-full py-4 mt-auto border-t bg-card/20 text-center text-muted-foreground text-[10px] uppercase tracking-widest font-medium">
          &copy; 2026 MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </main>
  );
}
