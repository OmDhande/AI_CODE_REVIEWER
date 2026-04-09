"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
} from "lucide-react";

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
  ai_suggestions: string;
  improved_code?: string | null;
}

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<CodeReviewResults | null>(null);
  const [originalCode, setOriginalCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedResults = sessionStorage.getItem("reviewResults");
    const storedCode = sessionStorage.getItem("originalCode");

    if (!storedResults) {
      router.push("/");
      return;
    }

    setResults(JSON.parse(storedResults));
    setOriginalCode(storedCode || "");
  }, [router]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  return (
    <div className="min-h-screen dark-gradient-bg relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/")}
            className="text-white hover:bg-white/10"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-white">Code Analysis Results</h1>
          </div>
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
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="glass p-4 rounded-lg">
                  <div className="text-2xl font-bold text-white">{results.complexity}</div>
                  <div className="text-sm text-gray-400">Complexity</div>
                </div>
                <div className="glass p-4 rounded-lg">
                  <div className="text-2xl font-bold text-white">{results.analysis.num_functions}</div>
                  <div className="text-sm text-gray-400">Functions</div>
                </div>
                <div className="glass p-4 rounded-lg">
                  <div className="text-2xl font-bold text-white">{results.analysis.loops}</div>
                  <div className="text-sm text-gray-400">Loops</div>
                </div>
                <div className="glass p-4 rounded-lg">
                  <div className="text-2xl font-bold text-white">{results.analysis.conditionals}</div>
                  <div className="text-sm text-gray-400">Conditionals</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bug Prediction Card */}
        <Card className="mb-6 glass border-white/10" data-testid="bug-prediction-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              {results.bugs_prediction === "No Major Issues" ? (
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-yellow-400" />
              )}
              Bug Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Prediction:</span>
                <span className={`font-semibold ${
                  results.bugs_prediction === "No Major Issues" ? "text-green-400" : "text-yellow-400"
                }`}>
                  {results.bugs_prediction}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Confidence:</span>
                <span className="font-semibold text-white">{results.bugs_confidence}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Analysis Tabs */}
        <Card className="glass border-white/10 mb-6">
          <Tabs defaultValue="suggestions" className="w-full">
            <TabsList className="w-full grid grid-cols-3 bg-white/5">
              <TabsTrigger value="suggestions" className="data-[state=active]:bg-purple-500/20" data-testid="tab-suggestions">
                <Sparkles className="w-4 h-4 mr-2" />
                AI Suggestions
              </TabsTrigger>
              <TabsTrigger value="original" className="data-[state=active]:bg-purple-500/20" data-testid="tab-original">
                <Code2 className="w-4 h-4 mr-2" />
                Original Code
              </TabsTrigger>
              <TabsTrigger value="improved" className="data-[state=active]:bg-purple-500/20" data-testid="tab-improved">
                <TrendingUp className="w-4 h-4 mr-2" />
                Improved Code
              </TabsTrigger>
            </TabsList>

            <TabsContent value="suggestions" className="p-6">
              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap text-gray-300 bg-black/30 p-4 rounded-lg font-sans text-sm">
                  {results.ai_suggestions}
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="original" className="p-6">
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/10 border-white/20 hover:bg-white/20"
                  onClick={() => copyToClipboard(originalCode)}
                  data-testid="copy-original-button"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
                <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-gray-300 text-sm font-mono">
                  {originalCode}
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="improved" className="p-6">
              {results.improved_code ? (
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/10 border-white/20 hover:bg-white/20"
                    onClick={() => copyToClipboard(results.improved_code!)}
                    data-testid="copy-improved-button"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-gray-300 text-sm font-mono">
                    {results.improved_code}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <Code2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No improved code version available</p>
                  <p className="text-sm mt-2">The AI suggestions above provide recommendations for improvement</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
