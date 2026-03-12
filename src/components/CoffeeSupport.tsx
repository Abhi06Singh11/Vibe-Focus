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
import { Coffee, Heart, QrCode, Copy, Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";

export function CoffeeSupport() {
  const [open, setOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qty, setQty] = useState("1");
  
  const upiId = "abhi8900singh@oksbi";
  
  const handleCopyUPI = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "UPI ID copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const amount = parseInt(qty) * 3;
  // Dynamic UPI QR Link (using a public QR generator for the UPI URI scheme)
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${upiId}&pn=Abhi&am=${amount}&cu=INR`;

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
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl flex items-center gap-2">
            Support Vibe Focus <Heart className="h-5 w-5 text-red-500 fill-red-500" />
          </DialogTitle>
        </DialogHeader>
        
        {!showQR ? (
          <div className="grid gap-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="qty">Quantity</Label>
              <Select value={qty} onValueChange={setQty}>
                <SelectTrigger>
                  <SelectValue placeholder="Select amount" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Coffee ($3 / ₹250 approx)</SelectItem>
                  <SelectItem value="3">3 Coffees ($9 / ₹750 approx)</SelectItem>
                  <SelectItem value="5">5 Coffees ($15 / ₹1250 approx)</SelectItem>
                  <SelectItem value="10">10 Coffees ($30 / ₹2500 approx)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Pay via UPI ID</Label>
              <div className="flex gap-2">
                <Input value={upiId} readOnly className="bg-muted font-mono text-xs" />
                <Button variant="outline" size="icon" onClick={handleCopyUPI}>
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <Button 
              className="w-full py-6 text-lg gap-2" 
              onClick={() => setShowQR(true)}
              variant="default"
            >
              <QrCode className="h-5 w-5" /> Generate QR for Coffee
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-white p-4 rounded-2xl shadow-inner border">
              <Image 
                src={qrUrl} 
                alt="UPI QR Code" 
                width={200} 
                height={200}
                className="rounded-lg"
              />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium">Scan with any UPI App</p>
              <p className="text-xs text-muted-foreground font-mono">{upiId}</p>
            </div>
            <Button variant="ghost" onClick={() => setShowQR(false)} className="text-xs underline">
              Back to details
            </Button>
          </div>
        )}

        <DialogFooter className="sm:justify-center text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
            Thank you for your support!
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
