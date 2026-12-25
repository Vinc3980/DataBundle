"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Wallet, AlertTriangle } from "lucide-react";

interface WalletData {
  balance: number;
  topUps: Array<{
    id: string;
    amount: number;
    note: string | null;
    createdAt: string;
  }>;
}

export default function AdminWalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchWallet();
  }, []);

  async function fetchWallet() {
    try {
      const res = await fetch("/api/admin/wallet");
      const data = await res.json();
      setWallet(data);
    } catch {
      toast.error("Failed to load wallet data");
    } finally {
      setIsLoading(false);
    }
  }

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          note: note || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add top-up");
      }

      toast.success("Top-up recorded successfully!");
      setIsDialogOpen(false);
      setAmount("");
      setNote("");
      fetchWallet();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add top-up");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !wallet) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Wallet Management</h1>
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  const isLowBalance = wallet.balance < 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Wallet Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Record Top-Up
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Wallet Top-Up</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleTopUp} className="space-y-4">
              <div className="space-y-2">
                <Label>Amount (GH₵)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Note (Optional)</Label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. MTN Mobile Money transfer to aggregator"
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Recording..." : "Record Top-Up"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Balance Card */}
      <Card className={isLowBalance ? "border-yellow-500" : ""}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-primary/10 p-3">
                <Wallet className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Balance</p>
                <p className="text-3xl font-bold">
                  GH₵ {wallet.balance.toFixed(2)}
                </p>
              </div>
            </div>
            {isLowBalance && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Low Balance
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top-Up History */}
      <Card>
        <CardHeader>
          <CardTitle>Top-Up History</CardTitle>
        </CardHeader>
        <CardContent>
          {wallet.topUps.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No top-ups recorded yet
            </p>
          ) : (
            <div className="space-y-3">
              {wallet.topUps.map((topUp) => (
                <div
                  key={topUp.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">
                      GH₵ {Number(topUp.amount).toFixed(2)}
                    </p>
                    {topUp.note && (
                      <p className="text-sm text-muted-foreground">
                        {topUp.note}
                      </p>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {new Date(topUp.createdAt).toLocaleString("en-GH")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
