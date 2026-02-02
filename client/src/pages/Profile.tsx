import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { Brain, ArrowLeft, User, Mail, Calendar, FileText, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const { data: analyses, isLoading: analysesLoading } = trpc.analyses.list.useQuery();
  const { data: resumes } = trpc.resumes.list.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      setLocation("/");
    },
  });

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
  };

  const getInitials = (name?: string | null, email?: string | null) => {
    if (name) {
      const parts = name.split(" ");
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    }
    if (email) {
      return email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "processing":
        return "secondary";
      case "failed":
        return "destructive";
      default:
        return "outline";
    }
  };

  const completedAnalyses = analyses?.filter((a) => a.status === "completed").length || 0;
  const totalAnalyses = analyses?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Profile</span>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* User Information Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                    {getInitials(user?.name, user?.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">
                    {user?.name || "User"}
                  </CardTitle>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{user?.email || "No email provided"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <Badge variant="outline">{user?.role}</Badge>
                    </div>
                  </div>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                  Sign Out
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Statistics Card */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardDescription>Total Analyses</CardDescription>
                <CardTitle className="text-3xl">{totalAnalyses}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Completed</CardDescription>
                <CardTitle className="text-3xl text-[#FC6A00]">{completedAnalyses}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Resumes Uploaded</CardDescription>
                <CardTitle className="text-3xl">{resumes?.length || 0}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Analysis History */}
          <Card>
            <CardHeader>
              <CardTitle>Analysis History</CardTitle>
              <CardDescription>
                Your past resume analyses and their current status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analysesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : analyses && analyses.length > 0 ? (
                <div className="space-y-3">
                  {analyses.map((analysis) => {
                    const resume = resumes?.find((r) => r.id === analysis.resumeId);
                    return (
                      <Link key={analysis.id} href={`/analysis/${analysis.id}`}>
                        <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer">
                          <div className="flex items-center gap-4">
                            <FileText className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">
                                {resume?.filename || "Resume Analysis"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(analysis.startedAt).toLocaleDateString()} at{" "}
                                {new Date(analysis.startedAt).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {analysis.overallScore !== null && (
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">AI-Readiness</p>
                                <p className="text-lg font-bold text-primary">
                                  {analysis.overallScore}
                                </p>
                              </div>
                            )}
                            <Badge variant={getStatusColor(analysis.status)}>
                              {analysis.status}
                            </Badge>
                            {analysis.isPremium && (
                              <Badge variant="secondary">Premium</Badge>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No analyses yet</p>
                  <Link href="/dashboard">
                    <Button variant="link" className="mt-2">
                      Upload your first resume
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
