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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Wifi } from "lucide-react";

interface Network {
  id: string;
  name: string;
  color: string;
}

interface Bundle {
  id: string;
  dataSize: string;
  validityDays: number;
  costPrice: number;
  sellPrice: number;
  isActive: boolean;
  network: Network;
}

export default function AdminPricingPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);
  const [deletingBundle, setDeletingBundle] = useState<Bundle | null>(null);

  // Form state
  const [formNetworkId, setFormNetworkId] = useState("");
  const [form_dataSize, setFormDataSize] = useState("");
  const [form_validityDays, setFormValidityDays] = useState("30");
  const [form_costPrice, setFormCostPrice] = useState("");
  const [form_sellPrice, setFormSellPrice] = useState("");
  const [form_isActive, setFormIsActive] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const res = await fetch("/api/admin/bundles");
      const data = await res.json();
      setBundles(data.bundles);
      setNetworks(data.networks);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      networkId: formNetworkId,
      dataSize: form_dataSize,
      validityDays: parseInt(form_validityDays),
      costPrice: parseFloat(form_costPrice),
      sellPrice: parseFloat(form_sellPrice),
      isActive: form_isActive,
    };

    try {
      const url = editingBundle
        ? `/api/admin/bundles/${editingBundle.id}`
        : "/api/admin/bundles";
      const method = editingBundle ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save bundle");
      }

      toast.success(editingBundle ? "Bundle updated" : "Bundle created");
      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save");
    }
  };

  const resetForm = () => {
    setEditingBundle(null);
    setFormNetworkId("");
    setFormDataSize("");
    setFormValidityDays("30");
    setFormCostPrice("");
    setFormSellPrice("");
    setFormIsActive(true);
  };

  const openEditDialog = (bundle: Bundle) => {
    setEditingBundle(bundle);
    setFormNetworkId(bundle.networkId);
    setFormDataSize(bundle.dataSize);
    setFormValidityDays(bundle.validityDays.toString());
    setFormCostPrice(bundle.costPrice.toString());
    setFormSellPrice(bundle.sellPrice.toString());
    setFormIsActive(bundle.isActive);
    setIsDialogOpen(true);
  };

  const margin = form_costPrice && form_sellPrice
    ? ((parseFloat(form_sellPrice) - parseFloat(form_costPrice)) / parseFloat(form_sellPrice) * 100).toFixed(1)
    : "0";

  const handleDelete = async () => {
    if (!deletingBundle) return;

    try {
      const res = await fetch(`/api/admin/bundles/${deletingBundle.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete bundle");
      }

      toast.success(data.message || "Bundle deleted");
      setDeletingBundle(null);
      fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Pricing Management</h1>
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pricing Management</h1>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Bundle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingBundle ? "Edit Bundle" : "Add New Bundle"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Network</Label>
                <Select value={formNetworkId} onValueChange={setFormNetworkId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>
                  <SelectContent>
                    {networks.map((n) => (
                      <SelectItem key={n.id} value={n.id}>
                        {n.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Data Size</Label>
                <Input
                  value={form_dataSize}
                  onChange={(e) => setFormDataSize(e.target.value)}
                  placeholder="e.g. 5GB"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Validity (Days)</Label>
                <Input
                  type="number"
                  value={form_validityDays}
                  onChange={(e) => setFormValidityDays(e.target.value)}
                  min="1"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cost Price (GH₵)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form_costPrice}
                    onChange={(e) => setFormCostPrice(e.target.value)}
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sell Price (GH₵)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form_sellPrice}
                    onChange={(e) => setFormSellPrice(e.target.value)}
                    min="0"
                    required
                  />
                </div>
              </div>
              {form_costPrice && form_sellPrice && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <span className="text-muted-foreground">Margin: </span>
                  <span className="font-medium">{margin}%</span>
                  <span className="text-muted-foreground">
                    {" "}
                    (GH₵
                    {(parseFloat(form_sellPrice) - parseFloat(form_costPrice)).toFixed(2)}{" "}
                    profit per bundle)
                  </span>
                </div>
              )}
              <Button type="submit" className="w-full">
                {editingBundle ? "Update Bundle" : "Create Bundle"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bundles Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Network
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Data
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Validity
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Cost
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Sell
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Margin
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {bundles.map((bundle) => {
                  const margin =
                    ((Number(bundle.sellPrice) - Number(bundle.costPrice)) /
                      Number(bundle.sellPrice)) *
                    100;

                  return (
                    <tr key={bundle.id} className="border-b">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Wifi
                            className="h-4 w-4"
                            style={{ color: bundle.network.color }}
                          />
                          <span>{bundle.network.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {bundle.dataSize}
                      </td>
                      <td className="px-4 py-3">{bundle.validityDays} days</td>
                      <td className="px-4 py-3">
                        GH₵ {Number(bundle.costPrice).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        GH₵ {Number(bundle.sellPrice).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">{margin.toFixed(1)}%</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={bundle.isActive ? "default" : "secondary"}
                        >
                          {bundle.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(bundle)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => setDeletingBundle(bundle)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      {/* Delete Confirmation Dialog */}
      {deletingBundle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mx-auto mb-4">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">
              Delete Bundle
            </h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              Are you sure you want to delete the{" "}
              <span className="font-semibold">
                {deletingBundle.dataSize} {deletingBundle.network.name}
              </span>{" "}
              bundle?
            </p>
            <p className="text-xs text-gray-400 text-center mb-6">
              {deletingBundle.isActive
                ? "This bundle is active. It will be deactivated instead of deleted since it may have existing orders."
                : "This action cannot be undone."}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingBundle(null)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 transition-all duration-200"
              >
                {deletingBundle.isActive ? "Deactivate" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
