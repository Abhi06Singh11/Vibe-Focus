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
import { Coffee, Heart } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

export function CoffeeSupport() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Support Received!",
      description: `Thank you ${name || "kind stranger"}! We've received your support of ${qty} coffee(s).`,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground" size="icon">
          <Coffee className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl flex items-center gap-2">
              Support Vibe Focus <Heart className="h-5 w-5 text-red-500 fill-red-500" />
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-5 py-6">
            <div className="space-y-2">
              <Label htmlFor="qty">Quantity</Label>
              <Select value={qty} onValueChange={setQty}>
                <SelectTrigger>
                  <SelectValue placeholder="Select amount" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Coffee ($3)</SelectItem>
                  <SelectItem value="3">3 Coffees ($9)</SelectItem>
                  <SelectItem value="5">5 Coffees ($15)</SelectItem>
                  <SelectItem value="10">10 Coffees ($30)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name / Handle</Label>
              <Input 
                id="name" 
                placeholder="Anonymous" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" placeholder="Optional encouragement..." className="resize-none" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full py-6 text-lg">Support Development</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
