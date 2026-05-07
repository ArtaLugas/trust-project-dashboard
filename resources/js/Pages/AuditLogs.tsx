import React from "react";
import { Head, Link } from "@inertiajs/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/Components/ui/table";
import { Badge } from "@/Components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { ScrollArea } from "@/Components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/Components/ui/dialog";
import { Button } from "@/Components/ui/button";
import { Eye, ShieldAlert, History, User, Globe } from "lucide-react";

interface Log {
  id: number;
  userName: string;
  event: string;
  target: string;
  oldValues: any;
  newValues: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  fullDate: string;
}

interface Props {
  logs: {
    data: Log[];
    links: any[];
  };
}

const AuditLogs = ({ logs }: Props) => {
  const getEventBadge = (event: string) => {
    if (event.includes("delete")) return <Badge variant="destructive">{event}</Badge>;
    if (event.includes("create")) return <Badge className="bg-green-600">{event}</Badge>;
    if (event.includes("update")) return <Badge className="bg-blue-600">{event}</Badge>;
    if (event === "permission_denied")
      return (
        <Badge variant="outline" className="text-red-600 border-red-600">
          <ShieldAlert className="w-3 h-3 mr-1" /> {event}
        </Badge>
      );
    return <Badge variant="secondary">{event}</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <Head title="Audit Logs" />
      
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-primary" /> Audit Logs
          </h2>
          <p className="text-muted-foreground">
            Track all system activities and security events.
          </p>
        </div>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Network</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.data.length > 0 ? (
                logs.data.map((log) => (
                  <TableRow key={log.id} className="group transition-colors">
                    <TableCell className="font-medium text-xs">
                      <div className="flex flex-col">
                        <span>{log.createdAt}</span>
                        <span className="text-[10px] text-muted-foreground">{log.fullDate}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                        <span className="font-medium">{log.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getEventBadge(log.event)}</TableCell>
                    <TableCell>
                      <span className="text-sm font-mono text-muted-foreground">
                        {log.target}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-[11px]">
                        <div className="flex items-center gap-1">
                          <Globe className="w-3 h-3" /> {log.ipAddress}
                        </div>
                        <div className="text-muted-foreground">{log.userAgent}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              Activity Details #{log.id}
                            </DialogTitle>
                          </DialogHeader>
                          <ScrollArea className="mt-4 h-full max-h-[60vh] pr-4">
                            <div className="space-y-6">
                              {log.oldValues && (
                                <div className="space-y-2">
                                  <h4 className="text-sm font-semibold text-destructive flex items-center gap-1">
                                    <ShieldAlert className="w-4 h-4" /> Original State (Old Values)
                                  </h4>
                                  <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-[11px] font-mono">
                                    {JSON.stringify(log.oldValues, null, 2)}
                                  </pre>
                                </div>
                              )}
                              
                              {log.newValues && (
                                <div className="space-y-2">
                                  <h4 className="text-sm font-semibold text-primary">
                                    New State (Changes)
                                  </h4>
                                  <pre className="p-4 bg-primary/5 border border-primary/10 rounded-lg overflow-x-auto text-[11px] font-mono">
                                    {JSON.stringify(log.newValues, null, 2)}
                                  </pre>
                                </div>
                              )}

                              {!log.oldValues && !log.newValues && (
                                <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
                                  <History className="w-12 h-12 mb-2 opacity-20" />
                                  <p>No value changes recorded for this event.</p>
                                </div>
                              )}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No logs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {logs.links && logs.links.length > 3 && (
        <div className="flex justify-center items-center gap-1 py-4">
          {logs.links.map((link, i) => (
            <Link
              key={i}
              href={link.url || "#"}
              dangerouslySetInnerHTML={{ __html: link.label }}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                link.active
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-background border hover:bg-muted text-muted-foreground"
              } ${!link.url ? "opacity-50 cursor-not-allowed" : ""}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
