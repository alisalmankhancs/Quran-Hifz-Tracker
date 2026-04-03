import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDueReviews, getGetDueReviewsQueryKey, useRecordReview } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Review() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: dueReviews, isLoading } = useGetDueReviews({ query: { queryKey: getGetDueReviewsQueryKey() } });
  const recordReview = useRecordReview();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ good: 0, hard: 0, forgot: 0 });

  // Derive completion synchronously so there is never a render where
  // currentAyah is undefined while the completion screen hasn't shown yet.
  const isCompleted = dueReviews != null && dueReviews.length > 0 && currentIndex >= dueReviews.length;

  if (isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
      </div>
    );
  }

  if (!dueReviews || dueReviews.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-primary" />
        </div>
        <h2 className="text-3xl font-serif font-bold mb-3">All Caught Up!</h2>
        <p className="text-muted-foreground max-w-md mb-8 text-lg">
          You have reviewed all your scheduled ayahs for today. Enjoy your peace of mind.
        </p>
        <Link href="/">
          <Button size="lg" className="px-8 font-medium">Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-in slide-in-from-bottom-8 fade-in duration-700">
        <h2 className="text-4xl font-serif font-bold text-primary mb-2">Session Complete</h2>
        <p className="text-muted-foreground text-lg mb-10">Masha'Allah! You've finished your reviews for today.</p>
        
        <div className="grid grid-cols-3 gap-6 mb-10 w-full max-w-md">
          <div className="bg-card border rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-primary mb-1">{sessionStats.good}</div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Good</div>
          </div>
          <div className="bg-card border rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-orange-500 mb-1">{sessionStats.hard}</div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Hard</div>
          </div>
          <div className="bg-card border rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-destructive mb-1">{sessionStats.forgot}</div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Forgot</div>
          </div>
        </div>
        
        <Link href="/">
          <Button size="lg" className="px-8 shadow-md group">
            Return to Dashboard
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </div>
    );
  }

  const currentAyah = dueReviews[currentIndex];
  const progress = (currentIndex / dueReviews.length) * 100;

  const handleReview = (result: "good" | "hard" | "forgot") => {
    // Optimistic local stat update
    setSessionStats(prev => ({ ...prev, [result]: prev[result] + 1 }));
    
    // Background API call
    recordReview.mutate(
      { data: { ayahId: currentAyah.id, result } },
      {
        onError: () => {
          toast({ title: "Failed to save review", description: "Your progress might not be saved.", variant: "destructive" });
        }
      }
    );
    
    // Move to next card immediately for smooth feel
    setCurrentIndex(prev => prev + 1);
  };

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-serif font-bold">Daily Review</h1>
        <div className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
          {currentIndex + 1} / {dueReviews.length}
        </div>
      </div>
      
      <Progress value={progress} className="h-2 mb-12" />
      
      <div className="relative">
        {/* Card stack effect background */}
        <div className="absolute inset-0 bg-accent rounded-3xl translate-y-4 scale-95 opacity-50 pointer-events-none -z-10"></div>
        <div className="absolute inset-0 bg-accent rounded-3xl translate-y-2 scale-[0.98] opacity-75 pointer-events-none -z-10"></div>
        
        <Card className="bg-card border-border shadow-xl rounded-3xl overflow-hidden min-h-[300px] flex flex-col items-center justify-center p-10 animate-in fade-in slide-in-from-right-4 duration-300">
          <CardContent className="p-0 text-center w-full">
            <div className="text-6xl font-serif font-bold text-foreground mb-4">
              {currentAyah.surahName}
            </div>
            <div className="text-3xl font-medium text-muted-foreground/80 mb-8">
              Ayah {currentAyah.ayahNumber}
            </div>
            
            <p className="text-sm text-muted-foreground mb-12">
              Recite this ayah from memory, then rate your recall honestly.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <Button 
                variant="outline" 
                size="lg" 
                className="h-16 text-lg border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => handleReview("forgot")}
              >
                Forgot
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="h-16 text-lg border-orange-500/20 text-orange-600 hover:bg-orange-500/10 hover:text-orange-600"
                onClick={() => handleReview("hard")}
              >
                Hard
              </Button>
              <Button 
                size="lg" 
                className="h-16 text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
                onClick={() => handleReview("good")}
              >
                Good
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}