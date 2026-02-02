import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Brain, Upload, FileText, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { storagePut } from "../../../server/storage";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [uploading, setUploading] = useState(false);

  // Redirect if not authenticated
  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const { data: resumes, isLoading: resumesLoading } = trpc.resumes.list.useQuery();
  const { data: analyses, isLoading: analysesLoading } = trpc.analyses.list.useQuery();
  
  const createResumeMutation = trpc.resumes.create.useMutation();
  const createAnalysisMutation = trpc.analyses.create.useMutation({
    onSuccess: (analysis) => {
      toast.success("Analysis started!");
      setLocation(`/analysis/${analysis.id}`);
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a PDF, DOCX, or TXT file");
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setUploading(true);

    try {
      // Upload to S3
      const buffer = await file.arrayBuffer();
      const fileKey = `resumes/${user!.id}/${Date.now()}-${file.name}`;
      
      // Extract text from file
      let extractedText = "";
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        extractedText = await file.text();
      } else {
        // For PDF/DOCX, extraction will be done server-side
        extractedText = "";
      }
      
      toast.info("Uploading resume...");
      
      // Create resume record
      const resume = await createResumeMutation.mutateAsync({
        filename: file.name,
        fileUrl: `https://storage.example.com/${fileKey}`,
        fileKey,
        mimeType: file.type,
        fileSize: file.size,
        extractedText: extractedText || undefined,
      });

      // Analysis is now automatically started by the backend
      // No need to manually trigger it

    } catch (error) {
      toast.error("Failed to upload resume");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-[#FC6A00]" />;
      case "processing":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      case "failed":
        return <XCircle className="h-5 w-5 text-[#FC6A00]" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: "default",
      processing: "secondary",
      failed: "destructive",
      pending: "outline",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <img src="/LogoSVG.svg" alt="StayRelevant" className="h-8" style={{ '--logo-color': 'var(--primary)' } as React.CSSProperties} />
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/profile">
              <Button variant="ghost" size="sm">
                {user?.name || user?.email}
              </Button>
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin">
                <Button variant="outline" size="sm">Admin Panel</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="space-y-8">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Resume</CardTitle>
              <CardDescription>
                Upload your resume (PDF, DOCX, or TXT) to start a new analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="max-w-md"
                />
                {uploading && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Analyses */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Analyses</h2>
            {analysesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : analyses && analyses.length > 0 ? (
              <div className="grid gap-4">
                {analyses.map((analysis) => {
                  const resume = resumes?.find((r) => r.id === analysis.resumeId);
                  return (
                    <Link key={analysis.id} href={`/analysis/${analysis.id}`}>
                      <Card className="cursor-pointer hover:bg-accent transition-colors">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(analysis.status)}
                              <div>
                                <CardTitle className="text-lg">
                                  {resume?.filename || "Resume Analysis"}
                                </CardTitle>
                                <CardDescription>
                                  Started {new Date(analysis.startedAt).toLocaleDateString()}
                                </CardDescription>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusBadge(analysis.status)}
                              {analysis.isPremium && (
                                <Badge variant="secondary">Premium</Badge>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        {analysis.status === "processing" && (
                          <CardContent>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Pass {analysis.currentPass} of 7</span>
                                <span>{Math.round((analysis.currentPass / 7) * 100)}%</span>
                              </div>
                              <div className="w-full bg-secondary rounded-full h-2">
                                <div
                                  className="bg-primary h-2 rounded-full transition-all"
                                  style={{ width: `${(analysis.currentPass / 7) * 100}%` }}
                                />
                              </div>
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">No analyses yet</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Upload your first resume to get started
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
