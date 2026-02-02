import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Shield, Zap } from "lucide-react";

export default function Login() {
  const handleLogin = () => {
    const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
    const appId = import.meta.env.VITE_APP_ID;
    const redirectUri = `${window.location.origin}/api/oauth/callback`;
    const state = btoa(redirectUri);

    const url = new URL(`${oauthPortalUrl}/app-auth`);
    url.searchParams.set("appId", appId);
    url.searchParams.set("redirectUri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("type", "signIn");

    window.location.href = url.toString();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#CEFF6D]/20 via-white to-[#FC6A00]/20 p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Branding */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-gradient-to-br from-[#CEFF6D] to-[#FC6A00] rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Resume AI Analyzer</h1>
          <p className="text-gray-600">Stay Relevant in the Age of AI</p>
        </div>

        {/* Main Login Card */}
        <Card className="border-2">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Welcome Back</CardTitle>
            <CardDescription className="text-center">
              Sign in to access your career intelligence dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features List */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#CEFF6D]/30 to-[#FC6A00]/30 flex items-center justify-center flex-shrink-0">
                  <Brain className="h-5 w-5 text-[#FC6A00]" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">7-Pass AI Analysis</h3>
                  <p className="text-sm text-gray-600">
                    Comprehensive career intelligence through multi-pass processing
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">AI-Readiness Score</h3>
                  <p className="text-sm text-gray-600">
                    Understand your positioning in the evolving job market
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Actionable Insights</h3>
                  <p className="text-sm text-gray-600">
                    Get personalized recommendations and career pivot strategies
                  </p>
                </div>
              </div>
            </div>

            {/* Sign In Button */}
            <Button onClick={handleLogin} className="w-full bg-gradient-to-r from-[#CEFF6D] to-[#FC6A00] hover:from-[#CEFF6D]/90 hover:to-[#FC6A00]/90 text-gray-900 font-semibold shadow-lg" size="lg">
              Continue to Sign In
            </Button>

            {/* Privacy Note */}
            <p className="text-xs text-center text-gray-500">
              By signing in, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <button onClick={handleLogin} className="text-[#FC6A00] hover:underline font-medium">
            Sign up for free
          </button>
        </p>
      </div>
    </div>
  );
}
