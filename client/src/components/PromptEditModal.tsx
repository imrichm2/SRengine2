import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface PromptEditModalProps {
  promptId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PromptEditModal({ promptId, open, onOpenChange }: PromptEditModalProps) {
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPromptTemplate, setUserPromptTemplate] = useState("");
  const [description, setDescription] = useState("");
  
  const utils = trpc.useUtils();
  
  // Fetch prompt data when modal opens
  const { data: prompt, isLoading } = trpc.prompts.getById.useQuery(
    { id: promptId! },
    { enabled: !!promptId && open }
  );
  
  // Update form when prompt data loads
  useEffect(() => {
    if (prompt) {
      setSystemPrompt(prompt.systemPrompt);
      setUserPromptTemplate(prompt.userPromptTemplate);
      setDescription(prompt.description || "");
    }
  }, [prompt]);
  
  const updateMutation = trpc.prompts.update.useMutation({
    onSuccess: () => {
      toast.success("Prompt updated successfully");
      utils.prompts.list.invalidate();
      utils.prompts.getById.invalidate({ id: promptId! });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(`Failed to update prompt: ${error.message}`);
    },
  });
  
  const handleSave = () => {
    if (!promptId) return;
    
    updateMutation.mutate({
      id: promptId,
      systemPrompt,
      userPromptTemplate,
      description: description || undefined,
    });
  };
  
  const handleClose = () => {
    onOpenChange(false);
    // Reset form after modal closes
    setTimeout(() => {
      setSystemPrompt("");
      setUserPromptTemplate("");
      setDescription("");
    }, 200);
  };
  
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {prompt ? `Edit ${prompt.passName}` : "Edit Prompt"}
          </DialogTitle>
          <DialogDescription>
            Update the system prompt and user prompt template. Changes will be saved immediately.
          </DialogDescription>
        </DialogHeader>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of what this pass analyzes"
              />
            </div>
            
            {/* System Prompt */}
            <div className="space-y-2">
              <Label htmlFor="systemPrompt">System Prompt</Label>
              <Textarea
                id="systemPrompt"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Enter the system prompt that defines the AI's role and behavior..."
                className="min-h-[200px] font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Defines the AI's role, principles, and output requirements for this analysis pass.
              </p>
            </div>
            
            {/* User Prompt Template */}
            <div className="space-y-2">
              <Label htmlFor="userPromptTemplate">User Prompt Template</Label>
              <Textarea
                id="userPromptTemplate"
                value={userPromptTemplate}
                onChange={(e) => setUserPromptTemplate(e.target.value)}
                placeholder="Enter the user prompt template with {{variables}}..."
                className="min-h-[200px] font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Template with placeholders: {"{{resumeText}}"}, {"{{previousContext}}"}, {"{{groundedData}}"}
              </p>
            </div>
            
            {/* Metadata Display */}
            {prompt && (
              <div className="rounded-lg bg-muted p-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pass Number:</span>
                  <span className="font-medium">Pass {prompt.passNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version:</span>
                  <span className="font-medium">v{prompt.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="font-medium capitalize">{prompt.status}</span>
                </div>
              </div>
            )}
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={updateMutation.isPending || isLoading}
          >
            {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
