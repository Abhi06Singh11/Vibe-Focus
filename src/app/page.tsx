import { Clock } from "@/components/Clock";
import { FocusTimer } from "@/components/FocusTimer";
import { ThemeCustomizer } from "@/components/ThemeCustomizer";
import { CoffeeSupport } from "@/components/CoffeeSupport";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Toaster } from "@/components/ui/toaster";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 pt-4 md:px-8 md:pt-8 lg:px-12 lg:pt-12 overflow-x-hidden">
      <div className="w-full max-w-2xl flex flex-col items-center gap-6 md:gap-8 flex-1">
        <header className="w-full flex justify-between items-center bg-card/50 backdrop-blur-md p-4 rounded-2xl border shadow-sm">
          <Clock />
          <div className="flex gap-2">
            <ThemeCustomizer />
          </div>
        </header>

        <section className="w-full flex flex-col items-center gap-8">
          <Card className="w-full overflow-hidden border-none shadow-2xl bg-card">
            <CardContent className="p-8 md:p-12 flex flex-col items-center gap-10">
              <div className="text-center space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">Vibe Focus</h1>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                  Fine-tune your concentration with tailored work sessions.
                </p>
              </div>
              
              <FocusTimer />
            </CardContent>
          </Card>

          <div className="w-full max-w-lg space-y-4">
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
        </section>
      </div>

      <footer className="w-full py-4 mt-8 border-t bg-card/20 text-center text-muted-foreground text-[10px] uppercase tracking-widest font-medium">
        &copy; 2026 MYBESTGUIDE.IN. ALL RIGHTS RESERVED.
      </footer>

      <CoffeeSupport />
      <Toaster />
    </main>
  );
}
