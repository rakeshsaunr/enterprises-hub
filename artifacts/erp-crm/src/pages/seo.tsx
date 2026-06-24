import { useListSeoProjects, getListSeoProjectsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function SeoProjects() {
  const { data: projects, isLoading } = useListSeoProjects({ query: { queryKey: getListSeoProjectsQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">SEO Projects</h1>
        <Button>Add Project</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Website</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Keywords</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-full" /></TableCell></TableRow>
            ) : projects?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">No SEO projects found.</TableCell></TableRow>
            ) : (
              projects?.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.websiteUrl}</TableCell>
                  <TableCell>{project.clientName || "-"}</TableCell>
                  <TableCell><Badge variant="outline">{project.status}</Badge></TableCell>
                  <TableCell>{project.targetKeywords || 0}</TableCell>
                  <TableCell>
                    <Link href={`/seo/${project.id}`} className="text-primary hover:underline text-sm font-medium">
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
