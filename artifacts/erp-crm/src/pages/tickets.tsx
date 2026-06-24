import { useListTickets, getListTicketsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Tickets() {
  const { data: tickets, isLoading } = useListTickets({ query: { queryKey: getListTicketsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
        <Button>Add Ticket</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-full" /></TableCell></TableRow>
            ) : tickets?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">No tickets found.</TableCell></TableRow>
            ) : (
              tickets?.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">{ticket.subject}</TableCell>
                  <TableCell>{ticket.clientName || "-"}</TableCell>
                  <TableCell><Badge variant="outline">{ticket.status}</Badge></TableCell>
                  <TableCell><Badge variant="secondary">{ticket.priority}</Badge></TableCell>
                  <TableCell>
                    <Link href={`/tickets/${ticket.id}`} className="text-primary hover:underline text-sm font-medium">
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
