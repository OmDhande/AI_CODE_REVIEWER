"use client";

import { useState } from "react";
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
import { Code2, Sparkles, Shield, Zap, Upload, Loader2 } from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8001";

export default function HomePage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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

  return (
    <div className="min-h-screen dark-gradient-bg relative overflow-hidden">
      {/* Animated background shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-16">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
              <Code2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            AI Code Reviewer
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8">
            Analyze, optimize and secure your code instantly
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <div className="glass px-4 py-2 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              AI-Powered Analysis
            </div>
            <div className="glass px-4 py-2 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-400" />
              Security Checks
            </div>
            <div className="glass px-4 py-2 rounded-full text-sm text-gray-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400" />
              Instant Results
            </div>
          </div>
        </div>

        {/* Main Card */}
        <Card className="max-w-4xl mx-auto glass border-white/10 shadow-2xl">
          <CardContent className="p-6 md:p-8">
            {/* Language Selector */}
            <div className="mb-6">
              <Label htmlFor="language" className="text-gray-200 mb-2 block">
                Programming Language
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger
                  id="language"
                  className="w-full md:w-64 bg-white/5 border-white/10 text-white"
                  data-testid="language-selector"
                >
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/10">
                  <SelectItem value="python" data-testid="language-python">Python</SelectItem>
                  <SelectItem value="javascript" data-testid="language-javascript">JavaScript</SelectItem>
                  <SelectItem value="java" data-testid="language-java">Java</SelectItem>
                  <SelectItem value="c++" data-testid="language-cpp">C++</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Code Input */}
            <div className="mb-6">
              <Label htmlFor="code" className="text-gray-200 mb-2 block">
                Your Code
              </Label>
              <Textarea
                id="code"
                data-testid="code-input"
                placeholder="Paste your code here..."
                className="min-h-[300px] md:min-h-[400px] font-mono text-sm bg-black/30 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            {/* File Upload */}
            <div className="mb-6">
              <Label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-purple-500 transition-colors bg-white/5"
              >
                <Upload className="w-5 h-5 text-gray-300" />
                <span className="text-gray-300">Upload Code File (.py, .js, .java, .cpp)</span>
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
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Review Button */}
            <Button
              data-testid="review-button"
              onClick={handleReview}
              disabled={isLoading || !code.trim()}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-6 text-lg rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Code...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Review Code
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-400 text-sm">
          <p>Powered by AI • Secure • Fast</p>
        </div>
      </div>
    </div>
  );
}
