import { useListDomains, getListDomainsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Domains() {
  const { data: domains, isLoading } = useListDomains({ query: { queryKey: getListDomainsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Domains & Hosting</h1>
        <Button>Add Domain</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Domain Name</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-full" /></TableCell></TableRow>
            ) : domains?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">No domains found.</TableCell></TableRow>
            ) : (
              domains?.map((domain) => (
                <TableRow key={domain.id}>
                  <TableCell className="font-medium">{domain.domainName}</TableCell>
                  <TableCell>{domain.clientName || "-"}</TableCell>
                  <TableCell>{new Date(domain.expiryDate).toLocaleDateString()}</TableCell>
                  <TableCell><Badge variant="outline">{domain.status}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">Edit</Button>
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
