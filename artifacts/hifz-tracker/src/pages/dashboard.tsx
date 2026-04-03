import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetStreak, getGetStreakQueryKey, useGetWeakAreas, getGetWeakAreasQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Flame, Calendar, AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: streak, isLoading: isLoadingStreak } = useGetStreak({ query: { queryKey: getGetStreakQueryKey() } });
  const { data: weakAreas, isLoading: isLoadingWeakAreas } = useGetWeakAreas({ query: { queryKey: getGetWeakAreasQueryKey() } });

  const isLoading = isLoadingSummary || isLoadingStreak || isLoadingWeakAreas;

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-muted rounded-xl"></div>)}
        </div>
        <div className="h-64 bg-muted rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">Assalamu alaikum</h1>
        <p className="text-muted-foreground">Your journey with the Quran continues today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Memorized</CardTitle>
            <BookOpen className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.totalMemorized || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">ayahs perfectly recalled</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
            <Flame className={`w-4 h-4 ${streak?.reviewedToday ? "text-orange-500" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{streak?.currentStreak || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {streak?.reviewedToday ? "Reviewed today!" : "Review to keep it going"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Due Reviews</CardTitle>
            <Calendar className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.dueToday || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">ayahs to review today</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Progress</CardTitle>
            <span className="text-sm font-bold text-primary">{summary?.percentComplete || 0}%</span>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold">{summary?.totalTracked || 0}</div>
            <Progress value={summary?.percentComplete || 0} className="h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card border-border shadow-sm h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-serif">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Weak Areas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!weakAreas || weakAreas.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <div className="bg-primary/5 p-4 rounded-full mb-4">
                  <BookOpen className="w-8 h-8 text-primary/40" />
                </div>
                <p>No weak areas right now.</p>
                <p className="text-sm mt-1">Keep up the good work!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {weakAreas.map((ayah) => (
                  <div key={ayah.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-accent/20">
                    <div>
                      <span className="font-medium text-foreground">{ayah.surahName}</span>
                      <span className="text-muted-foreground text-sm ml-2">Ayah {ayah.ayahNumber}</span>
                    </div>
                    <div className="text-xs font-medium px-2 py-1 rounded bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                      Failed {ayah.needsReviewCount} times
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Today's Focus</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center items-center py-10 text-center">
            {summary?.dueToday && summary.dueToday > 0 ? (
              <>
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <BookOpen className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">You have {summary.dueToday} ayahs to review</h3>
                <p className="text-muted-foreground mb-8 max-w-sm">
                  Consistent daily review is the key to strong hifz. 
                </p>
                <Link 
                  href="/review" 
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-lg font-medium transition-colors"
                >
                  Start Review
                </Link>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <BookOpen className="w-10 h-10 text-primary/60" />
                </div>
                <h3 className="text-xl font-bold mb-2">All caught up!</h3>
                <p className="text-muted-foreground mb-8 max-w-sm">
                  You've completed all your reviews for today. Masha'Allah.
                </p>
                <Link 
                  href="/track" 
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90 px-8 py-3 rounded-lg font-medium transition-colors"
                >
                  Add More to Track
                </Link>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}