import { useState } from "react";
import { useUploadResume, useGetResume } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { UploadCloud, FileText, CheckCircle2, Briefcase, GraduationCap, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

export default function ResumePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dragActive, setDragActive] = useState(false);

  const { data: resume, isLoading, error } = useGetResume();
  const uploadMutation = useUploadResume();

  const handleFileUpload = (file: File) => {
    if (!file) return;
    
    // Quick validation
    if (!file.name.match(/\.(pdf|doc|docx)$/i)) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload a PDF or Word document."
      });
      return;
    }

    uploadMutation.mutate({ data: { file } }, {
      onSuccess: () => {
        toast({ title: "Resume uploaded successfully!" });
        queryClient.invalidateQueries({ queryKey: ["/api/resume"] });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: err.error || "Something went wrong."
        });
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.dataTransfer?.files[0] || e.target.files?.[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Your Profile</h1>
        <p className="text-muted-foreground mt-1">Upload your resume to unlock AI matching and tailored advice.</p>
      </div>

      <Card className={`border-2 border-dashed transition-colors ${dragActive ? 'border-primary bg-primary/5' : 'border-border/60 hover:border-primary/50'}`}>
        <CardContent className="p-12 text-center">
          <div 
            className="flex flex-col items-center justify-center space-y-4"
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <UploadCloud size={32} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Upload your latest resume</h3>
              <p className="text-sm text-muted-foreground mt-1">PDF, DOC, or DOCX (Max 5MB)</p>
            </div>
            
            <div className="pt-4 relative">
              <input 
                type="file" 
                id="resume-upload" 
                className="sr-only" 
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={uploadMutation.isPending}
              />
              <label htmlFor="resume-upload">
                <Button asChild disabled={uploadMutation.isPending} className="cursor-pointer shadow-md">
                  <span>
                    {uploadMutation.isPending ? "Parsing Resume..." : "Select File"}
                  </span>
                </Button>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64" />
        </div>
      ) : resume ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h2 className="text-2xl font-bold flex items-center">
              <CheckCircle2 className="w-6 h-6 mr-2 text-emerald-500" /> 
              Parsed Profile
            </h2>
            <div className="text-sm text-muted-foreground flex items-center bg-secondary px-3 py-1 rounded-full">
              <FileText className="w-4 h-4 mr-2" />
              Last updated: {new Date(resume.updatedAt).toLocaleDateString()}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center"><Target className="w-4 h-4 mr-2 text-primary" /> Target Role</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-lg">{resume.targetRole || "Not specified"}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center"><Code className="w-4 h-4 mr-2 text-primary" /> Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {resume.skills.map(skill => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                    {resume.skills.length === 0 && <span className="text-muted-foreground text-sm">No skills detected.</span>}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader className="pb-4 border-b">
                  <CardTitle className="text-lg flex items-center"><Briefcase className="w-5 h-5 mr-2 text-primary" /> Experience</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-8">
                  {resume.experience.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No experience found.</p>
                  ) : (
                    resume.experience.map((exp, i) => (
                      <div key={i} className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-primary/50 before:rounded-full before:ring-4 before:ring-primary/10">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2">
                          <div>
                            <h4 className="font-bold text-lg">{exp.title}</h4>
                            <p className="text-muted-foreground font-medium">{exp.company}</p>
                          </div>
                          <div className="text-sm font-mono text-muted-foreground mt-1 sm:mt-0 bg-secondary px-2 py-0.5 rounded">
                            {exp.startDate} - {exp.endDate || "Present"}
                          </div>
                        </div>
                        <ul className="list-disc pl-4 space-y-1.5 mt-3 text-muted-foreground text-sm leading-relaxed">
                          {exp.bullets.map((bullet, j) => (
                            <li key={j}>{bullet}</li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-4 border-b">
                  <CardTitle className="text-lg flex items-center"><GraduationCap className="w-5 h-5 mr-2 text-primary" /> Education</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {resume.education.map((edu, i) => (
                    <div key={i} className="flex flex-col sm:flex-row sm:justify-between">
                      <div>
                        <h4 className="font-bold">{edu.institution}</h4>
                        <p className="text-muted-foreground">{edu.degree} in {edu.field}</p>
                      </div>
                      <div className="text-right mt-1 sm:mt-0">
                        <p className="font-mono text-sm">{edu.graduationYear}</p>
                        {edu.gpa && <p className="text-sm font-medium text-emerald-600">GPA: {edu.gpa}</p>}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}

// Needed to fix undefined icon
import { Target } from "lucide-react";