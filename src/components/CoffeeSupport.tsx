"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Coffee, Heart, QrCode, Minus, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import Image from "next/image";

export function CoffeeSupport() {
  const [open, setOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [typewriterText, setTypewriterText] = useState("");
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  
  const fullText = "Buy a coffee for me. !!";
  const upiId = "abhi8900singh@oksbi";
  const basePrice = 99;
  const totalAmount = quantity * basePrice;
  
  const upiUri = `upi://pay?pa=${upiId}&pn=Abhi&am=${totalAmount}&cu=INR`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiUri)}`;

  useEffect(() => {
    let i = 0;
    setIsTypingComplete(false);
    setTypewriterText("");
    
    const interval = setInterval(() => {
      if (i < fullText.length) {
        setTypewriterText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setIsTypingComplete(true), 500);
      }
    }, 80);

    return () => clearInterval(interval);
  }, []);

  const increment = () => setQuantity(prev => prev + 1);
  const decrement = () => setQuantity(prev => Math.max(1, prev - 1));

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) setShowQR(false);
    }}>
      <DialogTrigger asChild>
        <div className="fixed bottom-8 right-8 z-50 group">
          {/* Circular Text SVG */}
          <div className={`absolute inset-[-40px] pointer-events-none transition-all duration-1000 ${isTypingComplete ? 'animate-spin-slow group-hover:animate-spin-fast' : ''}`}>
            <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
              <path
                id="textPath"
                d="M 80, 80 m -55, 0 a 55,55 0 1,1 110,0 a 55,55 0 1,1 -110,0"
                fill="none"
              />
              <text className="text-[11px] font-black uppercase tracking-[0.2em] fill-primary/70 dark:fill-primary/50">
                <textPath href="#textPath" startOffset="0%">
                  {typewriterText}
                </textPath>
              </text>
            </svg>
          </div>

          <Button 
            className="h-16 w-16 rounded-full shadow-3xl bg-[#f59e0b] hover:bg-[#d97706] text-white border-4 border-background transition-all hover:scale-110 active:scale-95 animate-coffee-pulse group-hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]" 
            size="icon"
            aria-label="Support the developer by buying a coffee"
          >
            <Coffee className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] overflow-hidden rounded-[2.5rem] border-2 shadow-3xl bg-background">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl font-black flex items-center gap-2">
            Support Project <Heart className="h-5 w-5 text-red-500 fill-red-500" />
          </DialogTitle>
        </DialogHeader>
        
        {!showQR ? (
          <div className="grid gap-6 py-4">
            <div className="space-y-4">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Coffee Quantity</Label>
              <div className="flex items-center gap-4 bg-muted/40 p-3 rounded-2xl border-2 border-dashed shadow-inner">
                <Button variant="outline" size="icon" onClick={decrement} className="rounded-full h-12 w-12 border-2 shadow-sm bg-background">
                  <Minus className="h-5 w-5" />
                </Button>
                <div className="flex-1 text-center">
                   <span className="text-4xl font-black tabular-nums">{quantity}</span>
                </div>
                <Button variant="outline" size="icon" onClick={increment} className="rounded-full h-12 w-12 border-2 shadow-sm bg-background">
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
              <div className="p-6 bg-primary/10 rounded-2xl text-center border-2 border-primary/20 shadow-sm">
                <span className="text-xs font-black text-muted-foreground uppercase tracking-widest block mb-1">Total Contribution</span>
                <span className="text-3xl font-black text-primary tabular-nums">₹{totalAmount}</span>
              </div>
            </div>

            <Button 
              className="w-full h-16 text-lg font-black gap-3 rounded-2xl shadow-xl transition-all border-2 border-primary/50" 
              onClick={() => setShowQR(true)}
              variant="default"
            >
              <QrCode className="h-6 w-6" /> GENERATE QR
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-white p-6 rounded-3xl shadow-2xl border-4 border-primary/20">
              <Image 
                src={qrUrl} 
                alt="UPI QR Code" 
                width={220} 
                height={220}
                className="rounded-lg"
              />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl font-black text-primary">₹{totalAmount}</p>
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">Scan with any UPI App</p>
              <p className="text-[10px] font-black text-primary/60 tracking-[0.2em] mt-2 bg-muted/50 py-1 px-3 rounded-full border">{upiId}</p>
            </div>
            <Button variant="ghost" onClick={() => setShowQR(false)} className="text-xs font-black uppercase tracking-widest hover:bg-transparent hover:underline text-muted-foreground transition-all">
              Modify Quantity
            </Button>
          </div>
        )}

        <DialogFooter className="sm:justify-center text-center mt-2 border-t-2 pt-4">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.4em] font-black opacity-60">
            Thank you for your support
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
