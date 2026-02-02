import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Brain, ArrowLeft, Plus, Edit, CheckCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { PromptEditModal } from "@/components/PromptEditModal";

export default function AdminPanel() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPass, setSelectedPass] = useState<number>(1);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingPromptId, setEditingPromptId] = useState<number | null>(null);

  if (!isAuthenticated || user?.role !== "admin") {
    setLocation("/");
    return null;
  }

  const { data: prompts, isLoading, refetch } = trpc.prompts.list.useQuery();
  const createPromptMutation = trpc.prompts.create.useMutation({
    onSuccess: () => {
      toast.success("Prompt created successfully");
      setDialogOpen(false);
      refetch();
    },
  });
  const updateStatusMutation = trpc.prompts.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Prompt status updated");
      refetch();
    },
  });

  const [formData, setFormData] = useState({
    passNumber: 1,
    passName: "",
    systemPrompt: "",
    userPromptTemplate: "",
    description: "",
    version: 1,
  });

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    await createPromptMutation.mutateAsync(formData);
  };

  const handlePromotePrompt = async (id: number, newStatus: "draft" | "staging" | "production") => {
    await updateStatusMutation.mutateAsync({ id, status: newStatus });
  };

  const passNames = [
    "Skills Extraction",
    "Experience Analysis",
    "AI-Readiness Assessment",
    "Gap Analysis",
    "Industry Trends Alignment",
    "Career Recommendations",
    "Final Synthesis",
  ];

  const groupedPrompts = prompts?.reduce((acc, prompt) => {
    if (!acc[prompt.passNumber]) {
      acc[prompt.passNumber] = [];
    }
    acc[prompt.passNumber].push(prompt);
    return acc;
  }, {} as Record<number, typeof prompts>);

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
            <span className="text-xl font-bold">Admin Panel</span>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Prompt Registry</h1>
              <p className="text-muted-foreground">
                Manage analysis prompts with versioning workflow
              </p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Prompt
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Prompt</DialogTitle>
                  <DialogDescription>
                    Add a new prompt version for one of the 7 analysis passes
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreatePrompt} className="space-y-4">
                  <div>
                    <Label>Pass Number</Label>
                    <Select
                      value={formData.passNumber.toString()}
                      onValueChange={(value) =>
                        setFormData({ ...formData, passNumber: parseInt(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            Pass {num}: {passNames[num - 1]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Pass Name</Label>
                    <Input
                      value={formData.passName}
                      onChange={(e) =>
                        setFormData({ ...formData, passName: e.target.value })
                      }
                      placeholder="e.g., Skills Extraction"
                      required
                    />
                  </div>

                  <div>
                    <Label>System Prompt</Label>
                    <Textarea
                      value={formData.systemPrompt}
                      onChange={(e) =>
                        setFormData({ ...formData, systemPrompt: e.target.value })
                      }
                      placeholder="System instructions for the LLM..."
                      rows={4}
                      required
                    />
                  </div>

                  <div>
                    <Label>User Prompt Template</Label>
                    <Textarea
                      value={formData.userPromptTemplate}
                      onChange={(e) =>
                        setFormData({ ...formData, userPromptTemplate: e.target.value })
                      }
                      placeholder="Use {{resumeText}} and {{previousContext}} variables..."
                      rows={6}
                      required
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="What does this pass analyze?"
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label>Version Number</Label>
                    <Input
                      type="number"
                      value={formData.version}
                      onChange={(e) =>
                        setFormData({ ...formData, version: parseInt(e.target.value) })
                      }
                      min={1}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={createPromptMutation.isPending}>
                    {createPromptMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Prompt"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Prompts by Pass */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-6">
              {[1, 2, 3, 4, 5, 6, 7].map((passNum) => (
                <Card key={passNum}>
                  <CardHeader>
                    <CardTitle>
                      Pass {passNum}: {passNames[passNum - 1]}
                    </CardTitle>
                    <CardDescription>
                      {groupedPrompts?.[passNum]?.length || 0} version(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {groupedPrompts?.[passNum] && groupedPrompts[passNum].length > 0 ? (
                      <div className="space-y-3">
                        {groupedPrompts[passNum].map((prompt) => (
                          <div
                            key={prompt.id}
                            className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                            onClick={() => {
                              setEditingPromptId(prompt.id);
                              setEditModalOpen(true);
                            }}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold">v{prompt.version}</span>
                                <Badge
                                  variant={
                                    prompt.status === "production"
                                      ? "default"
                                      : prompt.status === "staging"
                                      ? "secondary"
                                      : "outline"
                                  }
                                >
                                  {prompt.status}
                                </Badge>
                                {prompt.status === "production" && (
                                  <CheckCircle className="h-4 w-4 text-[#FC6A00]" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {prompt.description || "No description"}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Created {new Date(prompt.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {prompt.status === "draft" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handlePromotePrompt(prompt.id, "staging")}
                                >
                                  → Staging
                                </Button>
                              )}
                              {prompt.status === "staging" && (
                                <Button
                                  size="sm"
                                  onClick={() => handlePromotePrompt(prompt.id, "production")}
                                >
                                  → Production
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No prompts created yet</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      
      {/* Prompt Edit Modal */}
      <PromptEditModal
        promptId={editingPromptId}
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
      />
    </div>
  );
}
