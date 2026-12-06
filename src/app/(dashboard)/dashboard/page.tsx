"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, IndianRupee, Plus, AlertCircle, RefreshCw } from "lucide-react";

interface DashboardEvent {
  id: string;
  title: string;
  date: string;
  guestCount: number;
  budget: number | null;
  bookings?: unknown[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<DashboardEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          setEvents(data.events);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    
    if (session) {
      fetchEvents();
    }
  }, [session]);

  if (loading) {
    return <div className="flex items-center justify-center p-12"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hullo, {session?.user?.name || "Customer"} 👋</h1>
        <p className="text-muted-foreground mt-2">Here&apos;s your master celebration timeline and budget.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Guests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {events.reduce((acc, curr) => acc + (curr.guestCount || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{events.reduce((acc, curr) => acc + (curr.budget || 0), 0).toLocaleString("en-IN")}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Your Events</h2>
          <Link href="/dashboard/events/create">
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" /> New Event</Button>
          </Link>
        </div>

        {events.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-center bg-muted/40 border-dashed">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No events planned yet</h3>
            <p className="text-muted-foreground max-w-sm mb-6">Create your first event to start discovering vendors, managing guests, and tracking budget.</p>
            <Link href="/dashboard/events/create">
              <Button>Start Planning</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <CardDescription>{new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "long" })}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1"><Users className="w-4 h-4" /> {event.guestCount} Guests</span>
                    <span className="text-muted-foreground flex items-center gap-1"><IndianRupee className="w-4 h-4" /> {event.budget?.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="bg-muted rounded-md p-3 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <p>You have {event.bookings?.length || 0} active vendor bookings for this event.</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
