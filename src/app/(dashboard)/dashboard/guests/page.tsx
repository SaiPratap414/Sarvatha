import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default async function GuestsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) return null;

  const events = await prisma.event.findMany({
    where: { userId: session.user.id },
    include: { guestList: true },
    orderBy: { date: 'asc' }
  });

  const allGuests = events.flatMap(e => e.guestList.map(g => ({ ...g, eventTitle: e.title })));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Guest Management</h1>
        <p className="text-muted-foreground mt-2">Track RSVPs across all your celebrations.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Master Guest List</CardTitle>
          <CardDescription>You have {allGuests.length} guests across {events.length} events.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest Name</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>RSVP Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allGuests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground border-b-0">
                    No guests added yet.
                  </TableCell>
                </TableRow>
              ) : (
                allGuests.map(guest => (
                  <TableRow key={guest.id}>
                    <TableCell className="font-medium">{guest.guestName}</TableCell>
                    <TableCell>{guest.eventTitle}</TableCell>
                    <TableCell>{guest.contact || "-"}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        guest.rsvpStatus === 'ATTENDING' ? 'bg-green-100 text-green-800' :
                        guest.rsvpStatus === 'DECLINED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {guest.rsvpStatus}
                      </span>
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
