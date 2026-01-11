import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
<<<<<<< HEAD
import { UserPlus, Users, Loader2, BookOpen, CheckCircle, Trash2 } from 'lucide-react';
=======
import { UserPlus, Users, Loader2, BookOpen, CheckCircle } from 'lucide-react';
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
import { Profile, LearningPath } from '@/types/database';
import { SendTestLinkDialog } from '@/components/admin/SendTestLinkDialog';

interface StudentWithProgress extends Profile {
  user_roles?: { role: string }[];
  student_path_assignments?: {
    path_id: string;
    start_date: string;
    learning_paths?: LearningPath;
  }[];
}

const AdminStudents = () => {
  const [students, setStudents] = useState<StudentWithProgress[]>([]);
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [selectedPath, setSelectedPath] = useState<string>('');
  
  // New student form
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');

  const fetchStudents = async () => {
    // Fetch profiles
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesError) {
<<<<<<< HEAD
      if (import.meta.env.DEV) {
        console.error('Error fetching profiles:', profilesError);
      }
=======
      console.error('Error fetching profiles:', profilesError);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
      toast.error('Failed to load students');
      setLoading(false);
      return;
    }

    // Fetch roles
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('user_id, role');

    // Fetch assignments with paths
    const { data: assignmentsData } = await supabase
      .from('student_path_assignments')
      .select('user_id, path_id, start_date, learning_paths(*)');

    // Combine data
    const combined = (profilesData || []).map((profile: any) => ({
      ...profile,
      user_roles: (rolesData || []).filter((r: any) => r.user_id === profile.id),
      student_path_assignments: (assignmentsData || []).filter((a: any) => a.user_id === profile.id),
    }));

    // Filter to only show students
    const studentProfiles = combined.filter((p: any) => 
      p.user_roles?.some((r: any) => r.role === 'student')
    );
    setStudents(studentProfiles);
    setLoading(false);
  };

  const fetchPaths = async () => {
    const { data, error } = await supabase
      .from('learning_paths')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
<<<<<<< HEAD
      if (import.meta.env.DEV) {
        console.error('Error fetching paths:', error);
      }
=======
      console.error('Error fetching paths:', error);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
    } else {
      setPaths(data || []);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchPaths();
  }, []);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      // Get current session token
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error('You must be logged in to create students');
        setIsCreating(false);
        return;
      }

      // Call edge function to create student without affecting admin session
      const response = await supabase.functions.invoke('create-student', {
        body: {
          email: newEmail,
          password: newPassword,
          fullName: newName,
        },
      });

      if (response.error) {
        toast.error(response.error.message || 'Failed to create student');
      } else if (response.data?.error) {
        toast.error(response.data.error);
      } else {
        toast.success('Student account created successfully!');
        setDialogOpen(false);
        setNewEmail('');
        setNewPassword('');
        setNewName('');
        fetchStudents();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create student');
    }
    setIsCreating(false);
  };

  const handleAssignPath = async () => {
    if (!selectedStudent || !selectedPath) return;
    
    setIsAssigning(true);
    const { error } = await supabase
      .from('student_path_assignments')
      .insert({
        user_id: selectedStudent,
        path_id: selectedPath,
        start_date: new Date().toISOString().split('T')[0],
      });

    if (error) {
      if (error.code === '23505') {
        toast.error('Student is already assigned to this path');
      } else {
<<<<<<< HEAD
        if (import.meta.env.DEV) {
          console.error(error);
        }
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
        toast.error('Failed to assign path');
        console.error(error);
      }
    } else {
      toast.success('Path assigned successfully!');
      setAssignDialogOpen(false);
      setSelectedStudent(null);
      setSelectedPath('');
      fetchStudents();
    }
    setIsAssigning(false);
  };

<<<<<<< HEAD
  const handleRemoveStudent = async (studentId: string, studentName: string) => {
    if (!confirm(`Are you sure you want to remove ${studentName}? This will delete all their progress data.`)) return;

    // Delete related data first
    await supabase.from('student_progress').delete().eq('user_id', studentId);
    await supabase.from('student_path_assignments').delete().eq('user_id', studentId);
    await supabase.from('user_roles').delete().eq('user_id', studentId);
    
    const { error } = await supabase.from('profiles').delete().eq('id', studentId);

    if (error) {
      if (import.meta.env.DEV) {
        console.error('Error removing student:', error);
      }
      toast.error('Failed to remove student');
    } else {
      toast.success('Student removed successfully');
      fetchStudents();
    }
  };

=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Student Management</h1>
          <p className="text-muted-foreground">Create and manage student accounts</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <SendTestLinkDialog />
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="glow-primary">
                <UserPlus className="mr-2 h-4 w-4" />
                Create Student
              </Button>
            </DialogTrigger>
            <DialogContent className="glass">
              <DialogHeader>
                <DialogTitle>Create New Student</DialogTitle>
                <DialogDescription>
                  Create a new student account with email and password
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateStudent} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    className="bg-secondary/50"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Student'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Total Students</CardDescription>
            <CardTitle className="text-3xl">{students.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Users className="h-8 w-8 text-primary/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Active Paths</CardDescription>
            <CardTitle className="text-3xl">{paths.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <BookOpen className="h-8 w-8 text-accent/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Enrolled</CardDescription>
            <CardTitle className="text-3xl">
              {students.filter(s => s.student_path_assignments && s.student_path_assignments.length > 0).length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle className="h-8 w-8 text-success/50" />
          </CardContent>
        </Card>
      </div>

      {/* Students Table */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle>All Students</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No students yet. Create your first student above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Assigned Path</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.full_name}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        {student.student_path_assignments && student.student_path_assignments.length > 0 ? (
                          <Badge variant="secondary">
                            {student.student_path_assignments[0].learning_paths?.title || 'Assigned'}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.student_path_assignments && student.student_path_assignments.length > 0
                          ? new Date(student.student_path_assignments[0].start_date).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      <TableCell>
<<<<<<< HEAD
                        <div className="flex items-center gap-2">
                          <Dialog open={assignDialogOpen && selectedStudent === student.id} onOpenChange={(open) => {
                            setAssignDialogOpen(open);
                            if (!open) setSelectedStudent(null);
                          }}>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedStudent(student.id)}
                                disabled={paths.length === 0}
                              >
                                Assign Path
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="glass">
                              <DialogHeader>
                                <DialogTitle>Assign Learning Path</DialogTitle>
                                <DialogDescription>
                                  Select a learning path to assign to {student.full_name}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <Select value={selectedPath} onValueChange={setSelectedPath}>
                                  <SelectTrigger className="bg-secondary/50">
                                    <SelectValue placeholder="Select a path" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {paths.map((path) => (
                                      <SelectItem key={path.id} value={path.id}>
                                        {path.title} ({path.duration_days} days)
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Button
                                  onClick={handleAssignPath}
                                  className="w-full"
                                  disabled={!selectedPath || isAssigning}
                                >
                                  {isAssigning ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Assigning...
                                    </>
                                  ) : (
                                    'Assign Path'
                                  )}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveStudent(student.id, student.full_name)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
=======
                        <Dialog open={assignDialogOpen && selectedStudent === student.id} onOpenChange={(open) => {
                          setAssignDialogOpen(open);
                          if (!open) setSelectedStudent(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedStudent(student.id)}
                              disabled={paths.length === 0}
                            >
                              Assign Path
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="glass">
                            <DialogHeader>
                              <DialogTitle>Assign Learning Path</DialogTitle>
                              <DialogDescription>
                                Select a learning path to assign to {student.full_name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <Select value={selectedPath} onValueChange={setSelectedPath}>
                                <SelectTrigger className="bg-secondary/50">
                                  <SelectValue placeholder="Select a path" />
                                </SelectTrigger>
                                <SelectContent>
                                  {paths.map((path) => (
                                    <SelectItem key={path.id} value={path.id}>
                                      {path.title} ({path.duration_days} days)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Button
                                onClick={handleAssignPath}
                                className="w-full"
                                disabled={!selectedPath || isAssigning}
                              >
                                {isAssigning ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Assigning...
                                  </>
                                ) : (
                                  'Assign Path'
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStudents;
