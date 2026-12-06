"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { PlusCircle, Trash2 } from "lucide-react";
import { getErrorMessage } from "@/lib/utils";

interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number;
}

export default function VendorServicesPage() {
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const fetchServices = async () => {
    setLoading(true);
    const res = await fetch("/api/services");
    if (res.ok) {
      const data = await res.json();
      setServices(data.services);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleAddService = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to add service");
      toast.success("Service added successfully");
      setIsAdding(false);
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Services</h1>
          <p className="text-muted-foreground mt-2">Add or edit the services you offer to clients.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="gap-2">
          <PlusCircle className="w-4 h-4" /> {isAdding ? "Cancel" : "Add Service"}
        </Button>
      </div>

      {isAdding && (
        <Card className="border-primary/50 shadow-md">
          <CardHeader>
            <CardTitle>New Service Package</CardTitle>
            <CardDescription>Detail exactly what&apos;s included in this offering.</CardDescription>
          </CardHeader>
          <form onSubmit={handleAddService}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Package Name</Label>
                <Input id="name" name="name" placeholder="e.g. Premium Photography Package" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Base Price (₹)</Label>
                <Input id="price" name="price" type="number" min="0" placeholder="50000" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (What&apos;s included?)</Label>
                <textarea 
                  id="description" 
                  name="description" 
                  className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="Includes 2 videographers, 1 candid photographer, drone shots..." 
                  required 
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2 bg-muted/20 border-t py-4">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit">Save Service</Button>
            </CardFooter>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto"/></div>
      ) : services.length === 0 ? (
        <div className="text-center py-20 border-dashed border-2 rounded-xl bg-card">
          <h3 className="text-xl font-bold mb-2">No services yet</h3>
          <p className="text-muted-foreground mb-4">You need to add at least one service to start receiving bookings.</p>
          <Button onClick={() => setIsAdding(true)}>Create Your First Package</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {services.map(svc => (
            <Card key={svc.id}>
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardTitle className="text-lg">{svc.name}</CardTitle>
                  <CardDescription>₹{svc.price.toLocaleString("en-IN")}</CardDescription>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">{svc.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
