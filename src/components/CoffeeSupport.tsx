"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Coffee, Heart, QrCode, Copy, Check, Minus, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";

export function CoffeeSupport() {
  const [open, setOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [quantity, setQuantity] = useState(1);
  
  const upiId = "abhi8900singh@oksbi";
  const basePrice = 99;
  const totalAmount = quantity * basePrice;
  
  const handleCopyUPI = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "UPI ID copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  // Dynamic UPI QR Link
  const upiUri = `upi://pay?pa=${upiId}&pn=Abhi&am=${totalAmount}&cu=INR`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiUri)}`;

  const increment = () => setQuantity(prev => prev + 1);
  const decrement = () => setQuantity(prev => Math.max(1, prev - 1));

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) setShowQR(false);
    }}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-xl bg-primary hover:bg-primary/90 text-primary-foreground z-50 border-4 border-background" size="icon">
          <Coffee className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl flex items-center gap-2">
            Support Vibe Focus <Heart className="h-5 w-5 text-red-500 fill-red-500" />
          </DialogTitle>
        </DialogHeader>
        
        {!showQR ? (
          <div className="grid gap-6 py-4">
            <div className="space-y-3">
              <Label htmlFor="quantity" className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Number of Coffees</Label>
              <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" onClick={decrement} className="rounded-full h-10 w-10">
                  <Minus className="h-4 w-4" />
                </Button>
                <Input 
                  id="quantity"
                  type="number" 
                  value={quantity} 
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="text-center font-bold text-lg h-12"
                />
                <Button variant="outline" size="icon" onClick={increment} className="rounded-full h-10 w-10">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-center text-primary font-bold text-xl mt-2">
                Total: ₹{totalAmount}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pay via UPI ID</Label>
              <div className="flex gap-2">
                <Input value={upiId} readOnly className="bg-muted font-mono text-xs h-10" />
                <Button variant="outline" size="icon" onClick={handleCopyUPI} className="h-10 w-10">
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <Button 
              className="w-full py-7 text-lg gap-3 rounded-2xl shadow-lg hover:shadow-xl transition-all" 
              onClick={() => setShowQR(true)}
              variant="default"
            >
              <QrCode className="h-6 w-6" /> Generate QR for ₹{totalAmount}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-white p-6 rounded-3xl shadow-xl border-2 border-primary/10">
              <Image 
                src={qrUrl} 
                alt="UPI QR Code" 
                width={220} 
                height={220}
                className="rounded-lg"
              />
            </div>
            <div className="text-center space-y-2">
              <p className="text-lg font-bold">₹{totalAmount} for {quantity} Coffee{quantity > 1 ? 's' : ''}</p>
              <p className="text-sm font-medium text-muted-foreground">Scan with any UPI App (GPay, PhonePe, etc.)</p>
              <p className="text-xs font-mono text-primary/60">{upiId}</p>
            </div>
            <Button variant="ghost" onClick={() => setShowQR(false)} className="text-sm font-semibold hover:bg-transparent hover:underline">
              Change Quantity
            </Button>
          </div>
        )}

        <DialogFooter className="sm:justify-center text-center mt-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">
            Thank you for keeping me caffeinated!
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
