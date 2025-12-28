import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Download, Loader2, TrendingUp, Users, CheckCircle, Clock, BarChart3, PieChart } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';

interface ProgressReport {
  student_name: string;
  student_email: string;
  path_title: string;
  current_day: number;
  total_days: number;
  completed_modules: number;
  average_score: number;
  last_activity: string;
}

interface PathStats {
  name: string;
  students: number;
  avgProgress: number;
  avgScore: number;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const AdminAnalytics = () => {
  const [reports, setReports] = useState<ProgressReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [pathStats, setPathStats] = useState<PathStats[]>([]);

  const fetchAnalytics = async () => {
    try {
      // Fetch all assignments
      const { data: assignments, error: assignmentsError } = await supabase
        .from('student_path_assignments')
        .select('*');

      if (assignmentsError) {
        console.error('Error fetching assignments:', assignmentsError);
        toast.error('Failed to load analytics');
        setLoading(false);
        return;
      }

      // Fetch all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Fetch all learning paths with modules
      const { data: learningPaths, error: pathsError } = await supabase
        .from('learning_paths')
        .select('*, modules(id)');

      if (pathsError) {
        console.error('Error fetching paths:', pathsError);
      }

    // Fetch all progress data
    const { data: progressData, error: progressError } = await supabase
      .from('student_progress')
      .select('*');

    if (progressError) {
      console.error('Error fetching progress:', progressError);
    }

      // Build reports
      const reportData: ProgressReport[] = (assignments || []).map((assignment: any) => {
        const profile = (profiles || []).find((p: any) => p.id === assignment.user_id);
        const path = (learningPaths || []).find((lp: any) => lp.id === assignment.path_id);
        const userProgress = (progressData || []).filter(
          (p: any) => p.user_id === assignment.user_id
        );
        const completedModules = userProgress.filter((p: any) => p.is_completed).length;
        const scores = userProgress.filter((p: any) => p.quiz_score !== null).map((p: any) => p.quiz_score);
        const avgScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 0;
        
        // Calculate current day based on start date
        const startDate = new Date(assignment.start_date);
        const today = new Date();
        const diffTime = today.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const currentDay = Math.min(Math.max(diffDays, 1), path?.duration_days || 1);

        const lastProgress = userProgress.sort((a: any, b: any) => 
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        )[0];

        return {
          student_name: profile?.full_name || 'Unknown',
          student_email: profile?.email || 'Unknown',
          path_title: path?.title || 'Unknown',
          current_day: currentDay,
          total_days: path?.duration_days || 0,
          completed_modules: completedModules,
          average_score: avgScore,
          last_activity: lastProgress?.updated_at || assignment.created_at,
        };
      });

      // Calculate path statistics for charts
      const pathMap = new Map<string, { students: number; totalProgress: number; totalScore: number; scoreCount: number }>();
      reportData.forEach(report => {
        const existing = pathMap.get(report.path_title) || { students: 0, totalProgress: 0, totalScore: 0, scoreCount: 0 };
        const progress = report.total_days > 0 ? (report.completed_modules / report.total_days) * 100 : 0;
        pathMap.set(report.path_title, {
          students: existing.students + 1,
          totalProgress: existing.totalProgress + progress,
          totalScore: existing.totalScore + report.average_score,
          scoreCount: existing.scoreCount + (report.average_score > 0 ? 1 : 0),
        });
      });

      const stats: PathStats[] = Array.from(pathMap.entries()).map(([name, data]) => ({
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        students: data.students,
        avgProgress: Math.round(data.totalProgress / data.students),
        avgScore: data.scoreCount > 0 ? Math.round(data.totalScore / data.scoreCount) : 0,
      }));

      setPathStats(stats);
      setReports(reportData);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const exportToExcel = () => {
    setExporting(true);

    const exportData = reports.map((r) => ({
      'Student Name': r.student_name,
      'Email': r.student_email,
      'Learning Path': r.path_title,
      'Current Day': r.current_day,
      'Total Days': r.total_days,
      'Completed Modules': r.completed_modules,
      'Average Quiz Score': `${r.average_score}%`,
      'Last Activity': new Date(r.last_activity).toLocaleString(),
      'Progress': `${Math.round((r.completed_modules / r.total_days) * 100)}%`,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Student Progress');
    
    // Auto-size columns
    const maxWidth = 30;
    const colWidths = Object.keys(exportData[0] || {}).map(() => ({ wch: maxWidth }));
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `student_progress_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    toast.success('Report exported successfully!');
    setExporting(false);
  };

  const totalStudents = reports.length;
  const avgCompletion = reports.length > 0
    ? Math.round(reports.reduce((acc, r) => acc + (r.completed_modules / r.total_days) * 100, 0) / reports.length)
    : 0;
  const avgScore = reports.length > 0
    ? Math.round(reports.reduce((acc, r) => acc + r.average_score, 0) / reports.length)
    : 0;

  // Prepare data for score distribution chart
  const scoreDistribution = [
    { range: '0-40%', count: reports.filter(r => r.average_score >= 0 && r.average_score < 40).length },
    { range: '40-60%', count: reports.filter(r => r.average_score >= 40 && r.average_score < 60).length },
    { range: '60-80%', count: reports.filter(r => r.average_score >= 60 && r.average_score < 80).length },
    { range: '80-100%', count: reports.filter(r => r.average_score >= 80).length },
  ];

  // Prepare data for progress distribution
  const progressDistribution = [
    { name: 'Not Started', value: reports.filter(r => r.completed_modules === 0).length },
    { name: 'In Progress', value: reports.filter(r => r.completed_modules > 0 && r.completed_modules < r.total_days).length },
    { name: 'Completed', value: reports.filter(r => r.completed_modules >= r.total_days && r.total_days > 0).length },
  ].filter(d => d.value > 0);

  const chartConfig = {
    students: { label: 'Students', color: 'hsl(var(--primary))' },
    avgProgress: { label: 'Avg Progress', color: 'hsl(var(--accent))' },
    avgScore: { label: 'Avg Score', color: 'hsl(var(--chart-3))' },
    count: { label: 'Students', color: 'hsl(var(--primary))' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive student progress insights</p>
        </div>

        <Button
          onClick={exportToExcel}
          disabled={exporting || reports.length === 0}
          className="glow-primary"
        >
          {exporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Export to Excel
            </>
          )}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Total Enrollments</CardDescription>
            <CardTitle className="text-3xl">{totalStudents}</CardTitle>
          </CardHeader>
          <CardContent>
            <Users className="h-8 w-8 text-primary/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Avg. Completion</CardDescription>
            <CardTitle className="text-3xl">{avgCompletion}%</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendingUp className="h-8 w-8 text-accent/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Avg. Quiz Score</CardDescription>
            <CardTitle className="text-3xl">{avgScore}%</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle className="h-8 w-8 text-green-500/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Active Today</CardDescription>
            <CardTitle className="text-3xl">
              {reports.filter(r => {
                const lastActivity = new Date(r.last_activity);
                const today = new Date();
                return lastActivity.toDateString() === today.toDateString();
              }).length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Clock className="h-8 w-8 text-yellow-500/50" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      {!loading && reports.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Students per Path */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Students per Learning Path
              </CardTitle>
              <CardDescription>Distribution of enrollments across paths</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px]">
                <BarChart data={pathStats}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="students" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Progress Distribution Pie */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Progress Distribution
              </CardTitle>
              <CardDescription>Overall student progress status</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px]">
                <RechartsPie>
                  <Pie
                    data={progressDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="value"
                  >
                    {progressDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </RechartsPie>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Score Distribution */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Quiz Score Distribution
              </CardTitle>
              <CardDescription>How students are performing in quizzes</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px]">
                <BarChart data={scoreDistribution}>
                  <XAxis dataKey="range" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Path Performance Comparison */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Path Performance
              </CardTitle>
              <CardDescription>Average progress and scores by path</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px]">
                <BarChart data={pathStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="avgProgress" name="Avg Progress %" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgScore" name="Avg Score %" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Progress Table */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle>Student Progress Report</CardTitle>
          <CardDescription>Detailed breakdown of all enrolled students</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No student enrollments yet. Assign students to learning paths to see analytics.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Path</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Avg Score</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Last Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report, idx) => {
                    const progressPercent = report.total_days > 0 
                      ? Math.round((report.completed_modules / report.total_days) * 100) 
                      : 0;
                    return (
                      <TableRow key={idx}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{report.student_name}</p>
                            <p className="text-xs text-muted-foreground">{report.student_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{report.path_title}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            Day {report.current_day}/{report.total_days}
                          </Badge>
                        </TableCell>
                        <TableCell>{report.completed_modules} modules</TableCell>
                        <TableCell>
                          <Badge variant={report.average_score >= 70 ? 'default' : 'destructive'}>
                            {report.average_score}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">{progressPercent}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(report.last_activity).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics;
