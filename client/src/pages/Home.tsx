import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Brain, FileText, TrendingUp, Zap, ArrowRight, Upload } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/LogoSVG.svg" alt="StayRelevant" className="h-8" style={{ '--logo-color': 'var(--primary)' } as React.CSSProperties} />
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                {user?.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost">Admin</Button>
                  </Link>
                )}
                <Link href="/profile">
                  <Button variant="ghost">Profile</Button>
                </Link>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button>Sign In</Button>
              </a>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-background to-muted relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full border-4 border-[#FC6A00]/30 opacity-50"></div>
        <div className="absolute top-20 left-20 w-24 h-24 rounded-full border-2 border-[#FC6A00]/20 opacity-40"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full border-4 border-[#FC6A00]/30 opacity-50"></div>
        <div className="absolute bottom-20 right-20 w-28 h-28 rounded-full border-2 border-[#FC6A00]/20 opacity-40"></div>
        
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-5xl font-bold tracking-tight">
              Stay Relevant in the <span className="text-primary">Age of AI</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Get comprehensive AI-powered career analysis through our 7-pass intelligence system. 
              Understand your positioning, identify gaps, and receive actionable recommendations.
            </p>
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="lg" className="gap-2 text-[#CEFF6D]">
                  Go to Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="lg" className="gap-2 text-[#CEFF6D]">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">
            7-Pass Career Intelligence Analysis
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <FileText className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Skills Extraction</CardTitle>
                <CardDescription>
                  Comprehensive analysis of your technical and soft skills
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Experience Analysis</CardTitle>
                <CardDescription>
                  Deep dive into your career trajectory and achievements
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Brain className="h-8 w-8 text-primary mb-2" />
                <CardTitle>AI-Readiness Score</CardTitle>
                <CardDescription>
                  Evaluate how prepared you are for AI-driven industries
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Gap Analysis</CardTitle>
                <CardDescription>
                  Identify missing skills and experience for your goals
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Industry Trends</CardTitle>
                <CardDescription>
                  Alignment with emerging opportunities and risks
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Career Recommendations</CardTitle>
                <CardDescription>
                  Personalized short-term and long-term action plans
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Final Synthesis</CardTitle>
                <CardDescription>
                  Executive summary with prioritized next steps
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#FC6A00] to-[#FC6A00] text-white relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-5 left-5 w-24 h-24 rounded-full border-2 border-white/30"></div>
        <div className="absolute top-10 left-10 w-16 h-16 rounded-full border border-white/20"></div>
        <div className="absolute bottom-5 right-5 w-32 h-32 rounded-full border-2 border-white/30"></div>
        <div className="absolute bottom-10 right-10 w-20 h-20 rounded-full border border-white/20"></div>
        
        <div className="container text-center space-y-6 relative z-10">
          <h2 className="text-4xl font-bold">Ready to Analyze Your Career?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Upload your resume and get instant insights powered by advanced AI analysis
          </p>
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" variant="secondary" className="gap-2">
                <Upload className="h-5 w-5" />
                Upload Resume
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" variant="secondary">
                Sign In to Continue
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-card">
        <div className="container">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Powered by</span>
              <img src="/LogoSVG.svg" alt="StayRelevant" className="h-6" style={{ '--logo-color': 'var(--primary)' } as React.CSSProperties} />
            </div>
            <p className="text-xs text-muted-foreground">© 2026 StayRelevant.work. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
