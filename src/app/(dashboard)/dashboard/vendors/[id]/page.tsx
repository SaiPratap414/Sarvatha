import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Star, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BookingForm } from "./booking-form";

export default async function VendorDetailPage({ params }: { params: { id: string } }) {
  const vendor = await prisma.vendorProfile.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: { name: true, email: true, city: true, phone: true }
      },
      services: true,
      reviews: {
        include: { customer: { select: { name: true } } }
      }
    }
  });

  if (!vendor) return notFound();

  const avgRating = vendor.reviews.length > 0 
    ? vendor.reviews.reduce((acc, curr) => acc + curr.rating, 0) / vendor.reviews.length 
    : 0;

  // Derive a base booking amount from priceRange or default
  const estimatedAmount = vendor.priceRange.includes("$$") ? 50000 : 15000;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <Link href="/dashboard/vendors" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Vendor Marketplace
      </Link>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Header Info */}
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold tracking-tight">{vendor.businessName}</h1>
              {vendor.isVerified && <CheckCircle2 className="w-6 h-6 text-green-500" />}
            </div>
            <div className="flex items-center gap-4 mt-3 text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {vendor.user.city || "Remote"}</span>
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-md text-sm font-medium">{vendor.category}</span>
              {avgRating > 0 && (
                <span className="flex items-center gap-1 text-secondary-foreground">
                  <Star className="w-4 h-4 fill-primary text-primary" /> {avgRating.toFixed(1)} ({vendor.reviews.length} reviews)
                </span>
              )}
            </div>
          </div>

          {/* Portfolio & Services (Mocked for now since it's an MVP) */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">About</h2>
            <p className="text-muted-foreground leading-relaxed">
              We provide premium {vendor.category.toLowerCase()} services for your special occasions. 
              Our priority is ensuring your event is memorable and perfectly executed. 
              Contact us to learn more about our custom packages.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Services Offered</h2>
            {vendor.services.length === 0 ? (
              <p className="text-muted-foreground italic">No specific packages listed. You can book a custom consultation.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {vendor.services.map(svc => (
                  <Card key={svc.id}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{svc.name}</CardTitle>
                      <CardDescription>₹{svc.price.toLocaleString("en-IN")}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{svc.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Reviews</h2>
            {vendor.reviews.length === 0 ? (
              <p className="text-muted-foreground italic">No reviews yet for this vendor.</p>
            ) : (
              <div className="space-y-4">
                {vendor.reviews.map(review => (
                  <Card key={review.id}>
                    <CardHeader className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-sm">{review.customer.name}</div>
                        <div className="flex text-primary">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-primary" : "fill-muted"}`} />
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    {review.comment && (
                      <CardContent className="pt-0 pb-4 text-sm text-muted-foreground">
                        {review.comment}
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="md:col-span-1">
          <Card className="sticky top-24 border-primary/20 shadow-md">
            <CardHeader>
              <CardTitle>Book {vendor.businessName}</CardTitle>
              <CardDescription>Secure your date instantly with an advance payment.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6 mb-6 rounded-lg bg-muted/50 border">
                <p className="text-sm text-muted-foreground mb-1">Estimated Base Price</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {vendor.priceRange}
                </p>
              </div>
              
              <BookingForm vendorId={vendor.id} vendorName={vendor.businessName} bookingAmount={estimatedAmount} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
