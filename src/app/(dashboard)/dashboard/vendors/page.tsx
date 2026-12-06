"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Star } from "lucide-react";

interface MarketplaceVendor {
  id: string;
  businessName: string;
  category: string;
  priceRange: string;
  isVerified: boolean;
  user?: { name: string | null; city: string | null } | null;
  reviews: { rating: number }[];
}

function VendorsMarketplace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [vendors, setVendors] = useState<MarketplaceVendor[]>([]);
  const [loading, setLoading] = useState(true);
  
  const currentCategory = searchParams.get("category") || "all";
  const currentCity = searchParams.get("city") || "";

  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (currentCategory !== "all") params.append("category", currentCategory);
      if (currentCity) params.append("city", currentCity);
      
      const res = await fetch(`/api/vendors?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setVendors(data.vendors);
      }
      setLoading(false);
    };
    fetchVendors();
  }, [currentCategory, currentCity]);

  const handleFilter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const category = formData.get("category") as string;
    const city = formData.get("city") as string;
    
    const params = new URLSearchParams();
    if (category && category !== "all") params.append("category", category);
    if (city) params.append("city", city);
    
    router.push(`/dashboard/vendors?${params.toString()}`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Vendor Marketplace</h1>
        <p className="text-muted-foreground mt-2">Discover and book the finest vendors for your celebration.</p>
      </div>

      <Card className="bg-card shadow-sm border">
        <CardContent className="p-4">
          <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="space-y-2 flex-1 w-full">
              <label className="text-sm font-medium">Category</label>
              <Select name="category" defaultValue={currentCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Venue">Venue</SelectItem>
                  <SelectItem value="Catering">Catering</SelectItem>
                  <SelectItem value="Decor">Decor</SelectItem>
                  <SelectItem value="Photography">Photography</SelectItem>
                  <SelectItem value="Pandit">Pandit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2 flex-1 w-full">
              <label className="text-sm font-medium">City</label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input defaultValue={currentCity} name="city" placeholder="e.g. Bengaluru" className="pl-9" />
              </div>
            </div>
            
            <Button type="submit" className="w-full md:w-auto gap-2">
              <Search className="w-4 h-4" /> Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted rounded-t-xl" />
              <CardHeader className="space-y-2"><div className="h-6 bg-muted rounded w-1/2"/><div className="h-4 bg-muted rounded w-1/3"/></CardHeader>
              <CardContent><div className="h-4 bg-muted rounded w-full"/></CardContent>
            </Card>
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-20 border rounded-xl bg-card">
          <h3 className="text-xl font-bold mb-2">No vendors found</h3>
          <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor) => {
            const avgRating = vendor.reviews.length > 0 
              ? vendor.reviews.reduce((acc, curr) => acc + curr.rating, 0) / vendor.reviews.length 
              : 0;

            return (
              <Card key={vendor.id} className="overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                <div className="h-48 bg-muted relative">
                  {/* Decorative placeholder for portfolio image */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center">
                    <span className="text-4xl font-bold text-primary/30 uppercase">{vendor.businessName.substring(0,2)}</span>
                  </div>
                  {vendor.isVerified && (
                    <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow-sm">
                      Verified
                    </div>
                  )}
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{vendor.businessName}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {vendor.user?.city || "Remote"}
                      </CardDescription>
                    </div>
                    {avgRating > 0 && (
                      <div className="flex items-center gap-1 bg-secondary/20 text-secondary-foreground px-2 py-1 rounded-md text-xs font-bold">
                        <Star className="w-3 h-3 fill-primary text-primary" /> {avgRating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center justify-between mt-2">
                    <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-md font-medium">{vendor.category}</span>
                    <span className="text-sm font-medium">{vendor.priceRange}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-4 border-t bg-muted/20">
                  <Link href={`/dashboard/vendors/${vendor.id}`} className="w-full">
                    <Button variant="outline" className="w-full">View Details</Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function VendorsMarketplacePage() {
  return (
    <Suspense fallback={null}>
      <VendorsMarketplace />
    </Suspense>
  );
}
