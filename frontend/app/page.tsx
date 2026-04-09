"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Code2, Sparkles, Shield, Zap, Upload, Loader2, Lightbulb } from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8001";

// Debounce hook
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function HomePage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [liveSuggestions, setLiveSuggestions] = useState<string[]>([]);
  const [liveScore, setLiveScore] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Debounce code changes for real-time analysis
  const debouncedCode = useDebounce(code, 1500);

  // Real-time analysis
  useEffect(() => {
    if (debouncedCode.trim().length > 10) {
      analyzeRealtime();
    } else {
      setLiveSuggestions([]);
      setLiveScore(null);
    }
  }, [debouncedCode, language]);

  const analyzeRealtime = async () => {
    setIsAnalyzing(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/review/quick`, {
        code: debouncedCode,
        language,
      });

      setLiveSuggestions(response.data.suggestions || []);
      setLiveScore(response.data.score);
    } catch (err) {
      console.error("Error in real-time analysis:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please enter some code to review");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(`${BACKEND_URL}/api/review`, {
        code,
        language,
      });

      // Store the results in sessionStorage and navigate
      sessionStorage.setItem("reviewResults", JSON.stringify(response.data));
      sessionStorage.setItem("originalCode", code);
      sessionStorage.setItem("language", language);
      router.push("/results");
    } catch (err: any) {
      console.error("Error reviewing code:", err);
      setError(err.response?.data?.detail || "Failed to review code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCode(content);

      // Auto-detect language from file extension
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext === "py") setLanguage("python");
      else if (ext === "js" || ext === "jsx") setLanguage("javascript");
      else if (ext === "java") setLanguage("java");
      else if (ext === "cpp" || ext === "cc") setLanguage("c++");
    };
    reader.readAsText(file);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen dark-gradient-bg relative overflow-hidden">
      {/* Animated background shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl shadow-lg">
              <Code2 className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-3 tracking-tight">
            AI Code Reviewer
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-6">
            Analyze, optimize and secure your code instantly with AI
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <div className="glass px-3 py-1.5 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              AI-Powered
            </div>
            <div className="glass px-3 py-1.5 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-400" />
              Security Scan
            </div>
            <div className="glass px-3 py-1.5 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400" />
              Real-time Tips
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {/* Main Editor Card - 2 columns on large screens */}
          <Card className="lg:col-span-2 glass border-white/10 shadow-2xl">
            <CardContent className="p-6 md:p-8">
              {/* Language Selector */}
              <div className="mb-4">
                <Label htmlFor="language" className="text-gray-200 mb-2 block text-sm font-semibold">
                  Programming Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger
                    id="language"
                    className="w-full md:w-64 bg-white/5 border-white/10 text-white hover:bg-white/10 transition-colors"
                    data-testid="language-selector"
                  >
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="python" data-testid="language-python">🐍 Python</SelectItem>
                    <SelectItem value="javascript" data-testid="language-javascript">⚡ JavaScript</SelectItem>
                    <SelectItem value="java" data-testid="language-java">☕ Java</SelectItem>
                    <SelectItem value="c++" data-testid="language-cpp">⚙️ C++</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Code Input */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="code" className="text-gray-200 text-sm font-semibold">
                    Your Code
                  </Label>
                  {isAnalyzing && (
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Analyzing...
                    </span>
                  )}
                </div>
                <Textarea
                  id="code"
                  data-testid="code-input"
                  placeholder="Paste your code here and get real-time suggestions..."
                  className="min-h-[350px] md:min-h-[450px] font-mono text-sm bg-black/40 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 resize-none"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>

              {/* File Upload */}
              <div className="mb-6">
                <Label
                  htmlFor="file-upload"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-white/5 transition-all bg-white/5"
                >
                  <Upload className="w-4 h-4 text-gray-300" />
                  <span className="text-gray-300 text-sm">Upload File (.py, .js, .java, .cpp)</span>
                  <input
                    id="file-upload"
                    data-testid="file-upload"
                    type="file"
                    className="hidden"
                    accept=".py,.js,.jsx,.java,.cpp,.c,.ts,.tsx"
                    onChange={handleFileUpload}
                  />
                </Label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Review Button */}
              <Button
                data-testid="review-button"
                onClick={handleReview}
                disabled={isLoading || !code.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-6 text-base rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Code...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Get Full Analysis
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Live Suggestions Sidebar */}
          <Card className="glass border-white/10 shadow-2xl h-fit sticky top-4" data-testid="live-suggestions">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-semibold text-white">Live Tips</h3>
              </div>

              {liveScore !== null && (
                <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="text-xs text-gray-400 mb-1">Quick Score</div>
                  <div className={`text-3xl font-bold ${getScoreColor(liveScore)}`}>
                    {liveScore}
                    <span className="text-xl">/100</span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {liveSuggestions.length > 0 ? (
                  liveSuggestions.map((suggestion, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white/5 rounded-lg border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition-colors"
                    >
                      {suggestion}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Lightbulb className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">
                      {code.trim().length < 10
                        ? "Start typing to see live suggestions"
                        : "Keep typing for real-time tips..."}
                    </p>
                  </div>
                )}
              </div>

              {liveSuggestions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-gray-500 text-center">
                    Click "Get Full Analysis" for detailed AI review
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>🚀 Powered by AI • 🔒 Secure • ⚡ Lightning Fast</p>
        </div>
      </div>
    </div>
  );
}
