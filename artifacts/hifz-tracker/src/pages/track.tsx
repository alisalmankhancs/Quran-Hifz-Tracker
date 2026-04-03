import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListAyahs, getListAyahsQueryKey, 
  useBulkCreateAyahs, 
  useUpdateAyah,
  AyahStatus
} from "@workspace/api-client-react";
import { SURAHS } from "@/lib/surahs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, ListPlus, BookOpen } from "lucide-react";

export default function Track() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: ayahs, isLoading } = useListAyahs({ query: { queryKey: getListAyahsQueryKey() } });
  const bulkCreate = useBulkCreateAyahs();
  const updateAyah = useUpdateAyah();

  const [selectedSurah, setSelectedSurah] = useState<string>("");
  const [startAyah, setStartAyah] = useState<string>("");
  const [endAyah, setEndAyah] = useState<string>("");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const handleBulkAdd = () => {
    const surahId = parseInt(selectedSurah);
    const start = parseInt(startAyah);
    const end = parseInt(endAyah);
    
    if (!surahId || isNaN(start) || isNaN(end)) {
      toast({ title: "Invalid input", description: "Please fill in all fields correctly.", variant: "destructive" });
      return;
    }
    
    const surah = SURAHS.find(s => s.number === surahId);
    if (!surah) return;

    if (start < 1 || end > surah.ayahCount || start > end) {
      toast({ title: "Invalid range", description: `Range must be between 1 and ${surah.ayahCount}.`, variant: "destructive" });
      return;
    }

    bulkCreate.mutate(
      { data: { surahNumber: surah.number, surahName: surah.name, startAyah: start, endAyah: end } },
      {
        onSuccess: () => {
          toast({ title: "Success", description: "Ayahs added to your tracker." });
          setSelectedSurah("");
          setStartAyah("");
          setEndAyah("");
          queryClient.invalidateQueries({ queryKey: getListAyahsQueryKey() });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to add ayahs. Some might already be tracked.", variant: "destructive" });
        }
      }
    );
  };

  const handleStatusChange = (id: number, newStatus: AyahStatus) => {
    updateAyah.mutate(
      { id, data: { status: newStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAyahsQueryKey() });
        }
      }
    );
  };

  // Group and filter ayahs
  const filteredAyahs = ayahs?.filter(a => {
    const matchesSearch = a.surahName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const groupedAyahs = filteredAyahs?.reduce((acc, ayah) => {
    if (!acc[ayah.surahName]) acc[ayah.surahName] = [];
    acc[ayah.surahName].push(ayah);
    return acc;
  }, {} as Record<string, typeof ayahs>);

  const getStatusBadgeColor = (status: AyahStatus) => {
    switch (status) {
      case "memorized": return "bg-primary/20 text-primary border-primary/30";
      case "memorizing": return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400";
      case "needs_review": return "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400";
      case "not_started": return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">Track Progress</h1>
        <p className="text-muted-foreground">Add ayahs to your tracker and monitor your memorization.</p>
      </div>

      <Card className="bg-card border-border shadow-sm overflow-visible">
        <CardHeader>
          <CardTitle className="text-lg font-serif">Add Ayahs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <Label>Surah</Label>
              <Select value={selectedSurah} onValueChange={setSelectedSurah}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Surah" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {SURAHS.map((s) => (
                    <SelectItem key={s.number} value={s.number.toString()}>
                      {s.number}. {s.name} ({s.ayahCount} ayahs)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Start Ayah</Label>
              <Input 
                type="number" 
                placeholder="1" 
                value={startAyah} 
                onChange={(e) => setStartAyah(e.target.value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>End Ayah</Label>
              <Input 
                type="number" 
                placeholder="10" 
                value={endAyah} 
                onChange={(e) => setEndAyah(e.target.value)} 
              />
            </div>
            
            <Button 
              className="w-full" 
              onClick={handleBulkAdd} 
              disabled={bulkCreate.isPending}
            >
              {bulkCreate.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ListPlus className="w-4 h-4 mr-2" />}
              Add to Tracker
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search surahs..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="memorizing">Memorizing</SelectItem>
              <SelectItem value="memorized">Memorized</SelectItem>
              <SelectItem value="needs_review">Needs Review</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
          </div>
        ) : !groupedAyahs || Object.keys(groupedAyahs).length === 0 ? (
          <div className="text-center py-20 bg-accent/30 rounded-xl border border-border/50 border-dashed">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-1">No ayahs found</h3>
            <p className="text-muted-foreground text-sm">Add some ayahs above to start tracking your progress.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedAyahs).map(([surahName, surahAyahs]) => (
              <div key={surahName} className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
                <h3 className="font-serif font-semibold text-lg border-b pb-2 text-foreground/80">{surahName}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {surahAyahs.sort((a, b) => a.ayahNumber - b.ayahNumber).map((ayah) => (
                    <div 
                      key={ayah.id} 
                      className="bg-card border border-border p-4 rounded-xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="font-medium">Ayah {ayah.ayahNumber}</div>
                      
                      <Select 
                        value={ayah.status} 
                        onValueChange={(val) => handleStatusChange(ayah.id, val as AyahStatus)}
                      >
                        <SelectTrigger className={`w-[130px] h-8 text-xs font-medium border rounded-full ${getStatusBadgeColor(ayah.status)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="memorizing">Memorizing</SelectItem>
                          <SelectItem value="memorized">Memorized</SelectItem>
                          <SelectItem value="needs_review">Needs Review</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}