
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
    <main className={`min-h-screen flex flex-col items-center px-4 md:px-8 lg:px-12 transition-all duration-500 bg-background ${isFocusMode ? 'pt-0' : 'pt-4 md:pt-8 lg:pt-12'}`}>
      <div className={`w-full max-w-4xl flex flex-col items-center flex-1 transition-all duration-500 ${isFocusMode ? 'justify-center' : 'gap-6 md:gap-10'}`}>
        
        {!isFocusMode && (
          <header className="w-full max-w-2xl flex justify-between items-center bg-card/50 backdrop-blur-md p-4 rounded-3xl border shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
            <Clock />
            <div className="flex gap-2">
              <ThemeCustomizer />
            </div>
          </header>
        )}

        <section className={`w-full flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'gap-0' : 'gap-10'}`}>
          <div className={`w-full grid ${!isFocusMode ? 'grid-cols-1 lg:grid-cols-3 gap-8' : 'grid-cols-1'}`}>
            <Card className={`lg:col-span-2 overflow-hidden transition-all duration-500 ${isFocusMode ? 'border-none shadow-none bg-transparent' : 'border-none shadow-2xl bg-card rounded-[3rem]'}`}>
              <CardContent className={`flex flex-col items-center transition-all duration-500 ${isFocusMode ? 'p-0 gap-0' : 'p-8 md:p-12 gap-10'}`}>
                {!isFocusMode && (
                  <div className="text-center space-y-2">
                    <h1 className="font-headline text-4xl font-bold tracking-tight text-primary">Vibe Focus</h1>
                    <p className="text-muted-foreground text-sm max-w-xs mx-auto font-medium">
                      High-performance workspace for deep work sessions.
                    </p>
                  </div>
                )}
                
                <FocusTimer isFocusMode={isFocusMode} onToggleFocusMode={toggleFocusMode} />
              </CardContent>
            </Card>

            {!isFocusMode && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-1000">
                <FocusStats />
                
                <div className="space-y-4">
                  <h2 className="font-headline text-lg font-bold px-2 uppercase tracking-widest text-muted-foreground">Common Questions</h2>
                  <Accordion type="single" collapsible className="w-full bg-card/30 rounded-3xl overflow-hidden border shadow-sm">
                    <AccordionItem value="item-1" className="border-b px-4">
                      <AccordionTrigger className="hover:no-underline text-sm font-bold">How do I use this?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground text-xs leading-relaxed">
                        Set your target focus goal, configure your timer, and enter Focus Mode for a dedicated, distraction-free environment.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2" className="border-b px-4">
                      <AccordionTrigger className="hover:no-underline text-sm font-bold">Why Wake Lock?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground text-xs leading-relaxed">
                        It prevents your screen from turning off, ensuring you always have a visual cue of your remaining focus time.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3" className="px-4 border-none">
                      <AccordionTrigger className="hover:no-underline text-sm font-bold">Data Privacy?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground text-xs leading-relaxed">
                        All analytics and session logs are stored locally in your browser. No data ever leaves your device.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {!isFocusMode && (
        <footer className="w-full py-6 mt-12 border-t bg-card/20 text-center text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-bold">
          &copy; {new Date().getFullYear()} MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
        </footer>
      )}

      {!isFocusMode && <CoffeeSupport />}
      <Toaster />
    </main>
  );
}
