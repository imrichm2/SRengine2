import { CheckCircle, Circle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnalysisProgressBarProps {
  currentPass: number;
  totalPasses?: number;
  status: "pending" | "processing" | "completed" | "failed";
}

const PASS_NAMES = [
  "Skills Extraction",
  "Experience Analysis",
  "AI-Readiness Score",
  "Gap Analysis",
  "Industry Landscape",
  "Learning Paths",
  "Final Synthesis"
];

export function AnalysisProgressBar({ 
  currentPass, 
  totalPasses = 7,
  status 
}: AnalysisProgressBarProps) {
  const progressPercentage = (currentPass / totalPasses) * 100;
  
  return (
    <Card className="border-[#FC6A00]/20">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {status === "processing" && (
            <Loader2 className="h-5 w-5 text-[#FC6A00] animate-spin" />
          )}
          {status === "completed" && (
            <CheckCircle className="h-5 w-5 text-[#FC6A00]" />
          )}
          Analysis Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">
              {status === "completed" 
                ? "Analysis Complete" 
                : `Pass ${currentPass} of ${totalPasses}`}
            </span>
            <span className="text-[#FC6A00] font-semibold">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#FC6A00] to-[#FC6A00]/80 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Stage Indicators */}
        <div className="space-y-3">
          {PASS_NAMES.map((passName, index) => {
            const passNumber = index + 1;
            const isCompleted = passNumber < currentPass || status === "completed";
            const isCurrent = passNumber === currentPass && status === "processing";
            const isPending = passNumber > currentPass && status !== "completed";

            return (
              <div
                key={passNumber}
                className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                  isCurrent ? "bg-[#FC6A00]/10 border border-[#FC6A00]/30" : ""
                }`}
              >
                <div className="flex-shrink-0">
                  {isCompleted ? (
                    <CheckCircle className="h-5 w-5 text-[#FC6A00]" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 text-[#FC6A00] animate-spin" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        isCompleted || isCurrent
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {passName}
                    </span>
                    {isCurrent && (
                      <span className="text-xs text-[#FC6A00] font-semibold">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span
                    className={`text-xs font-medium ${
                      isCompleted || isCurrent
                        ? "text-[#FC6A00]"
                        : "text-muted-foreground"
                    }`}
                  >
                    Pass {passNumber}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Status Message */}
        {status === "processing" && (
          <div className="text-center text-sm text-muted-foreground pt-2 border-t">
            <p>Analysis in progress... This may take a few minutes.</p>
          </div>
        )}
        {status === "completed" && (
          <div className="text-center text-sm text-[#FC6A00] font-medium pt-2 border-t">
            <p>✓ All passes completed successfully!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
