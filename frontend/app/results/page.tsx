"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Shield,
  TrendingUp,
  Code2,
  Copy,
  Check,
  Bug,
  Zap,
  Download,
  Loader2,
} from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8001";

interface AIAnalysis {
  bugs: string[];
  security: string[];
  optimizations: string[];
  improved_code?: string | null;
}

interface CodeReviewResults {
  quality_score: number;
  complexity: number;
  bugs_prediction: string;
  bugs_confidence: number;
  analysis: {
    functions: string[];
    num_functions: number;
    loops: number;
    conditionals: number;
  };
  ai_suggestions: AIAnalysis;
  improved_code?: string | null;
}

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<CodeReviewResults | null>(null);
  const [originalCode, setOriginalCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const storedResults = sessionStorage.getItem("reviewResults");
    const storedCode = sessionStorage.getItem("originalCode");
    const storedLang = sessionStorage.getItem("language");

    if (!storedResults) {
      router.push("/");
      return;
    }

    setResults(JSON.parse(storedResults));
    setOriginalCode(storedCode || "");
    setLanguage(storedLang || "python");
  }, [router]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReport = async () => {
    setDownloading(true);
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/review/download-report`,
        {
          code: originalCode,
          language: language,
        },
        {
          responseType: "blob",
        }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `code_review_report_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to download report. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-500/20 border-green-500/30";
    if (score >= 60) return "bg-yellow-500/20 border-yellow-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  if (!results) {
    return (
      <div className="min-h-screen dark-gradient-bg flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const aiSuggestions = results.ai_suggestions || { bugs: [], security: [], optimizations: [] };

  return (
    <div className="min-h-screen dark-gradient-bg relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/")}
              className="text-white hover:bg-white/10"
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">Analysis Results</h1>
              <p className="text-gray-400 mt-1">{language.charAt(0).toUpperCase() + language.slice(1)} Code Review</p>
            </div>
          </div>
          <Button
            onClick={downloadReport}
            disabled={downloading}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
            data-testid="download-report-button"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </>
            )}
          </Button>
        </div>

        {/* Quality Score Card */}
        <Card className={`mb-6 glass border ${getScoreBg(results.quality_score)}`} data-testid="quality-score-card">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h2 className="text-xl text-gray-300 mb-2">Overall Quality Score</h2>
                <div className={`text-6xl md:text-7xl font-bold ${getScoreColor(results.quality_score)}`}>
                  {results.quality_score}
                  <span className="text-3xl md:text-4xl">/100</span>
                </div>
                <p className="text-sm text-gray-400 mt-2">
                  {results.quality_score >= 80 ? "Excellent code quality!" : 
                   results.quality_score >= 60 ? "Good, with room for improvement" : 
                   "Needs significant improvements"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="glass p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-white">{results.complexity}</div>
                  <div className="text-sm text-gray-400">Complexity</div>
                </div>
                <div className="glass p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-white">{results.analysis.num_functions}</div>
                  <div className="text-sm text-gray-400">Functions</div>
                </div>
                <div className="glass p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-white">{results.analysis.loops}</div>
                  <div className="text-sm text-gray-400">Loops</div>
                </div>
                <div className="glass p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-white">{results.analysis.conditionals}</div>
                  <div className="text-sm text-gray-400">Conditionals</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analysis Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Bugs & Issues */}
          <Card className="glass border-white/10" data-testid="bugs-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Bug className="w-5 h-5 text-red-400" />
                Bugs & Issues
              </CardTitle>
              <CardDescription className="text-gray-400">
                {aiSuggestions.bugs?.length || 0} issue(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiSuggestions.bugs && aiSuggestions.bugs.length > 0 ? (
                  aiSuggestions.bugs.map((bug, idx) => (
                    <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-red-400 mt-1">•</span>
                      <span>{bug}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-green-400">✓ No bugs detected</li>
                )}
              </ul>
            </CardContent>
          </Card>

          {/* Security Issues */}
          <Card className="glass border-white/10" data-testid="security-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Shield className="w-5 h-5 text-yellow-400" />
                Security Issues
              </CardTitle>
              <CardDescription className="text-gray-400">
                {aiSuggestions.security?.length || 0} concern(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiSuggestions.security && aiSuggestions.security.length > 0 ? (
                  aiSuggestions.security.map((sec, idx) => (
                    <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">•</span>
                      <span>{sec}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-green-400">✓ No security issues</li>
                )}
              </ul>
            </CardContent>
          </Card>

          {/* Optimizations */}
          <Card className="glass border-white/10" data-testid="optimizations-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className="w-5 h-5 text-blue-400" />
                Optimizations
              </CardTitle>
              <CardDescription className="text-gray-400">
                {aiSuggestions.optimizations?.length || 0} suggestion(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiSuggestions.optimizations && aiSuggestions.optimizations.length > 0 ? (
                  aiSuggestions.optimizations.map((opt, idx) => (
                    <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-blue-400 mt-1">•</span>
                      <span>{opt}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-green-400">✓ Well optimized</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Bug Prediction Card */}
        <Card className="mb-6 glass border-white/10" data-testid="bug-prediction-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              {results.bugs_prediction === "No Major Issues" ? (
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-yellow-400" />
              )}
              ML Bug Prediction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass p-4 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">Prediction</div>
                <div className={`font-semibold text-lg ${
                  results.bugs_prediction === "No Major Issues" ? "text-green-400" : "text-yellow-400"
                }`}>
                  {results.bugs_prediction}
                </div>
              </div>
              <div className="glass p-4 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">Confidence</div>
                <div className="font-semibold text-lg text-white">{results.bugs_confidence}%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Tabs */}
        <Card className="glass border-white/10">
          <Tabs defaultValue="original" className="w-full">
            <TabsList className="w-full grid grid-cols-2 bg-white/5">
              <TabsTrigger value="original" className="data-[state=active]:bg-purple-500/20" data-testid="tab-original-code">
                <Code2 className="w-4 h-4 mr-2" />
                Original Code
              </TabsTrigger>
              <TabsTrigger value="improved" className="data-[state=active]:bg-purple-500/20" data-testid="tab-improved-code">
                <TrendingUp className="w-4 h-4 mr-2" />
                Improved Code
              </TabsTrigger>
            </TabsList>

            <TabsContent value="original" className="p-6">
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/10 border-white/20 hover:bg-white/20 z-10"
                  onClick={() => copyToClipboard(originalCode)}
                  data-testid="copy-original-button"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
                <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-gray-300 text-sm font-mono max-h-96">
                  {originalCode}
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="improved" className="p-6">
              {aiSuggestions.improved_code || results.improved_code ? (
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/10 border-white/20 hover:bg-white/20 z-10"
                    onClick={() => copyToClipboard(aiSuggestions.improved_code || results.improved_code!)}
                    data-testid="copy-improved-button"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-gray-300 text-sm font-mono max-h-96">
                    {aiSuggestions.improved_code || results.improved_code}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <Code2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No improved code version available</p>
                  <p className="text-sm mt-2">Apply the suggestions above to improve your code</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
