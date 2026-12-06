"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "@/lib/utils";

interface EventOption {
  id: string;
  title: string;
}

export function BookingForm({ vendorId, vendorName, bookingAmount }: { vendorId: string, vendorName: string, bookingAmount: number }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events);
      }
    };
    if (session) fetchEvents();
  }, [session]);

  const handleBooking = async () => {
    if (!selectedEventId) {
      toast.error("Please select an event to book this vendor for.");
      return;
    }

    setLoading(true);
    try {
      const advancePaid = 1000; // Mock 1000 INR advance
      
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId,
          eventId: selectedEventId,
          totalAmount: bookingAmount,
          advancePaid: advancePaid
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create booking");
      }

      const { bookingId } = await res.json();
      
      // Load Razorpay Script (mocked checkout flow)
      // Since this is a mock per the prompt: "Pay ₹1000 Advance Razorpay mock button"
      toast.promise(
        new Promise((resolve) => setTimeout(resolve, 2000)),
        {
          loading: "Initializing Razorpay Checkout...",
          success: () => {
            // Mocking payment success 
            fetch("/api/bookings/create", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId,
                paymentId: `pay_${Math.random().toString(36).substr(2, 9)}`,
                advancePaid: advancePaid
              })
            }).then(() => router.push("/dashboard"));

            return `Successfully paid ₹${advancePaid} to ${vendorName}!`;
          },
          error: "Payment failed"
        }
      );

    } catch (err) {
      toast.error(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Select your Event</label>
        <Select value={selectedEventId} onValueChange={(val) => setSelectedEventId(val || "")}>
          <SelectTrigger>
            <SelectValue placeholder="Which event is this for?" />
          </SelectTrigger>
          <SelectContent>
            {events.length === 0 ? (
              <SelectItem value="none" disabled>No events found. Create one first.</SelectItem>
            ) : (
              events.map(ev => (
                <SelectItem key={ev.id} value={ev.id}>{ev.title}</SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      <Button onClick={handleBooking} disabled={loading || !selectedEventId} className="w-full h-12 text-lg">
        {loading ? "Processing..." : `Pay ₹1000 Advance`}
      </Button>
      <p className="text-xs text-center text-muted-foreground mt-2">
        You are paying a secure advance via Razorpay. The remaining amount will be paid later.
      </p>
    </div>
  );
}
