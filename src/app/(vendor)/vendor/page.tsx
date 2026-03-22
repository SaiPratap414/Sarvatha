import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalendarCheck, DollarSign, Star, Users } from "lucide-react";

export default async function VendorDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) return null;

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      bookings: { include: { event: { select: { title: true, date: true } } }, orderBy: { createdAt: 'desc' } },
      reviews: true
    }
  });

  if (!vendor) return <div>Vendor profile not found</div>;

  const totalEarnings = vendor.bookings
    .filter(b => b.status === "CONFIRMED" || b.status === "COMPLETED")
    .reduce((acc, curr) => acc + curr.advancePaid, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hullo, {vendor.businessName} 👋</h1>
        <p className="text-muted-foreground mt-2">Here is your business overview and active bookings.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vendor.bookings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed Advance Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalEarnings.toLocaleString("en-IN")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {vendor.bookings.filter(b => b.status === "PENDING").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vendor.reviews.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
          <CardDescription>Your latest received requests and confirmed events.</CardDescription>
        </CardHeader>
        <CardContent>
          {vendor.bookings.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-dashed border-2 rounded-xl bg-muted/20">
              No bookings yet. Keep polishing your profile to attract customers!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vendor.bookings.map(booking => (
                <div key={booking.id} className="p-4 border rounded-xl bg-card shadow-sm hover:shadow-md transition-shadow text-sm flex flex-col justify-between h-32">
                  <div>
                    <div className="font-bold text-base truncate">{booking.event.title}</div>
                    <div className="text-muted-foreground mt-1 text-xs">{new Date(booking.event.date).toLocaleDateString("en-IN", { dateStyle: "long" })}</div>
                  </div>
                  <div className="flex justify-between items-end mt-4">
                    <div className="font-bold">₹{booking.totalAmount.toLocaleString("en-IN")}</div>
                    <div className={`text-xs px-2 py-1 rounded-md font-medium ${booking.status === "CONFIRMED" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                      {booking.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
