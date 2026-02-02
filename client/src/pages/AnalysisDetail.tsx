import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Brain, ArrowLeft, Loader2, CheckCircle, AlertCircle, Download } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { Streamdown } from "streamdown";
import { toast } from "sonner";

export default function AnalysisDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const analysisId = parseInt(id || "0");
  const { data, isLoading, error } = trpc.analyses.getById.useQuery({ id: analysisId });
  
  const generatePDFMutation = trpc.analyses.generatePDF.useMutation({
    onSuccess: (result) => {
      // Convert base64 to blob and download
      const byteCharacters = atob(result.pdfBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `career-analysis-${analysisId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('PDF report downloaded successfully');
    },
    onError: (error) => {
      toast.error(`Failed to generate PDF: ${error.message}`);
    },
  });
  
  const handleDownloadPDF = () => {
    generatePDFMutation.mutate({ analysisId });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <CardTitle className="text-center">Analysis Not Found</CardTitle>
            <CardDescription className="text-center">
              The requested analysis could not be found or you don't have access to it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button className="w-full">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { analysis, cisState, resume } = data;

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
            <span className="text-xl font-bold">Analysis Results</span>
          </div>
          <div className="ml-auto">
            {data?.analysis.status === "completed" && (
              <Button
                onClick={handleDownloadPDF}
                disabled={generatePDFMutation.isPending}
                className="gap-2"
              >
                {generatePDFMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download PDF Report
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="space-y-6">
          {/* Analysis Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">{resume?.filename}</CardTitle>
                  <CardDescription>
                    Started {new Date(analysis.startedAt).toLocaleDateString()}
                    {analysis.completedAt && 
                      ` • Completed ${new Date(analysis.completedAt).toLocaleDateString()}`
                    }
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant={analysis.status === "completed" ? "default" : "secondary"}>
                    {analysis.status}
                  </Badge>
                  {analysis.isPremium && <Badge variant="secondary">Premium</Badge>}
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

          {/* AI-Readiness Score */}
          {analysis.overallScore !== null && (
            <Card>
              <CardHeader>
                <CardTitle>AI-Readiness Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-bold text-primary">
                    {analysis.overallScore}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    out of 100
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Analysis Results Tabs */}
          {analysis.status === "completed" && cisState && (
            <Tabs defaultValue="synthesis" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="synthesis">Summary</TabsTrigger>
                <TabsTrigger value="skills">Skills</TabsTrigger>
                <TabsTrigger value="gaps">Gaps</TabsTrigger>
                <TabsTrigger value="recommendations">Actions</TabsTrigger>
              </TabsList>

              <TabsContent value="synthesis" className="space-y-4">
                {cisState.pass7Synthesis && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Executive Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Streamdown>{cisState.pass7Synthesis.executiveSummary}</Streamdown>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Key Insights</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass7Synthesis.keyInsights.map((insight: string, i: number) => (
                            <li key={i}>{insight}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Action Plan</h4>
                        <ol className="list-decimal list-inside space-y-1">
                          {cisState.pass7Synthesis.actionPlan.map((action: string, i: number) => (
                            <li key={i}>{action}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4" />
                        Confidence Level: {cisState.pass7Synthesis.confidenceLevel}%
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="skills" className="space-y-4">
                {cisState.pass1Skills && cisState.pass1Skills.skills && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Extracted Skills & Behavioral Traits</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {cisState.pass1Skills.skills.map((skill: string, i: number) => (
                          <Badge key={i} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {cisState.pass3AiReadiness && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle>AI-Related Strengths</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass3AiReadiness.strengths.map((strength: string, i: number) => (
                            <li key={i}>{strength}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Areas for Improvement</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass3AiReadiness.weaknesses.map((weakness: string, i: number) => (
                            <li key={i}>{weakness}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>

              <TabsContent value="gaps" className="space-y-4">
                {cisState.pass4Gaps && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle>Skill Gaps</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass4Gaps.skillGaps.map((gap: string, i: number) => (
                            <li key={i}>{gap}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Experience Gaps</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass4Gaps.experienceGaps.map((gap: string, i: number) => (
                            <li key={i}>{gap}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Recommended Certifications</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass4Gaps.certificationGaps.map((cert: string, i: number) => (
                            <li key={i}>{cert}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>

              <TabsContent value="recommendations" className="space-y-4">
                {cisState.pass6Recommendations && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle>Short-Term Actions (0-6 months)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ol className="list-decimal list-inside space-y-1">
                          {cisState.pass6Recommendations.shortTerm.map((action: string, i: number) => (
                            <li key={i}>{action}</li>
                          ))}
                        </ol>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Long-Term Goals (6-24 months)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ol className="list-decimal list-inside space-y-1">
                          {cisState.pass6Recommendations.longTerm.map((goal: string, i: number) => (
                            <li key={i}>{goal}</li>
                          ))}
                        </ol>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Learning Paths</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {cisState.pass6Recommendations.learningPaths.map((path: string, i: number) => (
                            <li key={i}>{path}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>
            </Tabs>
          )}

          {analysis.status === "failed" && (
            <Card>
              <CardHeader>
                <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <CardTitle className="text-center">Analysis Failed</CardTitle>
                <CardDescription className="text-center">
                  {analysis.errorMessage || "An error occurred during analysis"}
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
