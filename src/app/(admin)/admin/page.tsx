import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ShieldCheck, Users, Briefcase, Activity } from "lucide-react";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== "ADMIN") return <div>Unauthorized</div>;

  // Key metrics
  const totalUsers = await prisma.user.count();
  const totalVendors = await prisma.vendorProfile.count();
  const totalEvents = await prisma.event.count();
  const totalBookingsAmount = await prisma.booking.aggregate({ _sum: { advancePaid: true }});

  // Latest unverified vendors
  const unverifiedVendors = await prisma.vendorProfile.findMany({
    where: { isVerified: false },
    take: 5,
    include: { user: true },
    orderBy: { user: { createdAt: 'desc' }}
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-destructive">Platform Admin console</h1>
        <p className="text-muted-foreground mt-2">Monitor platform health and verify vendors.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVendors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events Hosted</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEvents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Adv. Processed</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(totalBookingsAmount._sum.advancePaid || 0).toLocaleString("en-IN")}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vendors Pending Verification</CardTitle>
          <CardDescription>Review and verify these profiles so they can appear in search.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unverifiedVendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-muted-foreground border-b-0">
                    All clear! No vendors pending verification.
                  </TableCell>
                </TableRow>
              ) : (
                unverifiedVendors.map(vendor => (
                  <TableRow key={vendor.id}>
                    <TableCell className="font-semibold">{vendor.businessName}</TableCell>
                    <TableCell>{vendor.category}</TableCell>
                    <TableCell>{vendor.user.name}</TableCell>
                    <TableCell>
                      {/* In a real app this would call an API, mocked for MVP */}
                      <button className="bg-primary text-primary-foreground text-xs px-3 py-1 rounded-sm font-medium hover:bg-primary/90">
                        Approve
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
