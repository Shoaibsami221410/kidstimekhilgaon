"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, PlusCircle, Pencil, Trash2, Loader2, BookOpen, Crown, Compass, Info } from "lucide-react"
import { ImagePicker } from "@/components/image-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getTeacherRank, sortTeachersByRank, TeacherRank } from "@/lib/teacher-rank"

export default function TeachersAdminPage() {
  const supabase = createClient()
  const [teachers, setTeachers] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Teacher Form State
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [courseId, setCourseId] = useState('none')
  const [qualifications, setQualifications] = useState('')
  const [experience, setExperience] = useState('')
  const [certifications, setCertifications] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setIsLoading(true)
    
    // Fetch from teacher_profiles table
    const { data: teacherData } = await supabase
      .from("teacher_profiles")
      .select("*")
      
    // Fetch all courses for the dropdown
    const { data: coursesData } = await supabase
      .from('courses')
      .select('id, title')

    if (coursesData) setCourses(coursesData)
    if (teacherData) {
      // Sort hierarchically: Director (Top) -> Coordinator (Next) -> Teachers
      const sorted = sortTeachersByRank(teacherData)
      setTeachers(sorted)
    }
      
    setIsLoading(false)
  }

  function openAddModal() {
    setEditingId(null)
    setName('')
    setRole('')
    setImageUrl('')
    setCourseId('none')
    setQualifications('')
    setExperience('')
    setCertifications('')
    setIsDialogOpen(true)
  }

  function openEditModal(teacher: any) {
    setEditingId(teacher.id)
    setName(teacher.name || '')
    setRole(teacher.role || '')
    setImageUrl(teacher.image_url || '')
    setCourseId(teacher.course_id || 'none')
    setQualifications(teacher.qualifications || '')
    setExperience(teacher.experience || '')
    setCertifications(teacher.certifications || '')
    setIsDialogOpen(true)
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this profile?")) return
    
    await supabase.from('teacher_profiles').delete().eq('id', id)
    fetchData()
  }

  async function handleSaveTeacher(e: React.FormEvent) {
    e.preventDefault()
    setIsAdding(true)

    try {
      const selectedCourseId = courseId === 'none' ? null : courseId
      
      const payload = {
        name,
        role: role.trim(),
        image_url: imageUrl,
        qualifications,
        experience,
        certifications,
        course_id: selectedCourseId
      }

      if (editingId) {
        // Update existing
        const { error } = await supabase
          .from('teacher_profiles')
          .update(payload)
          .eq('id', editingId)
          
        if (error) throw error
        alert("Profile updated successfully!")
      } else {
        // Insert new
        const { error } = await supabase
          .from('teacher_profiles')
          .insert([payload])
          
        if (error) throw error
        alert("Profile added successfully!")
      }

      setIsDialogOpen(false)
      fetchData() // Refresh list

    } catch (error: any) {
      alert("Error saving profile: " + error.message)
    }
    
    setIsAdding(false)
  }

  const getCourseName = (cId: string) => {
    if (!cId) return "No Course Assigned"
    const course = courses.find(c => c.id === cId)
    return course ? course.title : "Unknown Course"
  }

  // Quick preset helper
  const applyPresetRole = (presetRole: string) => {
    setRole(presetRole)
  }

  const currentRank = getTeacherRank(role)

  const renderRankBadge = (tRole?: string) => {
    const rank = getTeacherRank(tRole)
    switch (rank) {
      case "director":
        return (
          <Badge className="bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-100 flex items-center gap-1 font-semibold">
            <Crown className="w-3 h-3 text-amber-600 fill-amber-500/30" /> Director (Top Rank)
          </Badge>
        )
      case "coordinator":
        return (
          <Badge className="bg-blue-100 text-blue-900 border-blue-200 hover:bg-blue-100 flex items-center gap-1 font-semibold">
            <Compass className="w-3 h-3 text-blue-600" /> Coordinator (Rank 2)
          </Badge>
        )
      default:
        return (
          <Badge className="bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-50 flex items-center gap-1">
            <GraduationCap className="w-3 h-3 text-orange-500" /> Faculty Teacher
          </Badge>
        )
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-orange-500" />
            Teachers & Leadership Team
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Manage Directors, Coordinators, and Teachers. Hierarchy order is automatically applied.
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <Button onClick={openAddModal} className="h-9 bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            Add Member
          </Button>

          <DialogContent className="sm:max-w-[620px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Profile" : "Add New Team Member"}</DialogTitle>
              <DialogDescription>
                Set the position/role. Roles containing &quot;Director&quot; or &quot;Coordinator&quot; will automatically rank higher.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveTeacher} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Shafin / Shamima" required />
              </div>

              {/* Position / Role with Quick Presets */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="role">Position / Role Title</Label>
                  {role && (
                    <span className="text-xs">
                      Rank detected: {renderRankBadge(role)}
                    </span>
                  )}
                </div>
                <Input 
                  id="role" 
                  value={role} 
                  onChange={e => setRole(e.target.value)} 
                  placeholder="e.g. Branch Director, Branch Coordinator, Arts Teacher" 
                  required
                />
                
                {/* Preset Chips */}
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-medium text-slate-500">Quick Select Rank &amp; Role:</p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Branch Director")}
                      className={`text-xs px-2.5 py-1 rounded-md border flex items-center gap-1 transition-colors ${
                        role === "Branch Director" 
                          ? "bg-amber-100 border-amber-400 text-amber-900 font-bold" 
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300"
                      }`}
                    >
                      👑 Branch Director
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Managing Director")}
                      className={`text-xs px-2.5 py-1 rounded-md border flex items-center gap-1 transition-colors ${
                        role === "Managing Director" 
                          ? "bg-amber-100 border-amber-400 text-amber-900 font-bold" 
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300"
                      }`}
                    >
                      👑 Managing Director
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Branch Coordinator")}
                      className={`text-xs px-2.5 py-1 rounded-md border flex items-center gap-1 transition-colors ${
                        role === "Branch Coordinator" 
                          ? "bg-blue-100 border-blue-400 text-blue-900 font-bold" 
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-300"
                      }`}
                    >
                      🎯 Branch Coordinator
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Academic Coordinator")}
                      className={`text-xs px-2.5 py-1 rounded-md border flex items-center gap-1 transition-colors ${
                        role === "Academic Coordinator" 
                          ? "bg-blue-100 border-blue-400 text-blue-900 font-bold" 
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-300"
                      }`}
                    >
                      🎯 Academic Coordinator
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Kids time junior's teacher")}
                      className="text-xs px-2.5 py-1 rounded-md border bg-slate-50 border-slate-200 text-slate-700 hover:bg-orange-50 hover:border-orange-200"
                    >
                      🎨 Junior Teacher
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Drawing & Painting Teacher")}
                      className="text-xs px-2.5 py-1 rounded-md border bg-slate-50 border-slate-200 text-slate-700 hover:bg-orange-50 hover:border-orange-200"
                    >
                      🎨 Arts Teacher
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetRole("Clay & Craft teacher")}
                      className="text-xs px-2.5 py-1 rounded-md border bg-slate-50 border-slate-200 text-slate-700 hover:bg-orange-50 hover:border-orange-200"
                    >
                      🎨 Clay &amp; Craft
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <ImagePicker 
                  value={imageUrl} 
                  onChange={setImageUrl} 
                  label="Profile Photo URL" 
                />
              </div>

              {/* Course Assignment */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="flex items-center gap-2 font-semibold text-blue-600">
                  <BookOpen className="w-4 h-4" /> Assign to Course Page
                </Label>
                <Select value={courseId} onValueChange={(val) => setCourseId(val || 'none')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">-- No Course Assigned --</SelectItem>
                    {courses.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">For subject teachers, this links their card to that course details page.</p>
              </div>

              {/* Experience and Qualifications */}
              <div className="space-y-4 pt-2 border-t">
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience</Label>
                  <Input id="experience" placeholder="e.g. 5 Years" value={experience} onChange={e => setExperience(e.target.value)} />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="qualifications">Qualifications</Label>
                  <Input id="qualifications" placeholder="e.g. Masters in Child Development / B.Ed" value={qualifications} onChange={e => setQualifications(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="certifications">Specialization / Philosophy</Label>
                  <Input id="certifications" placeholder="e.g. Early Childhood Stimulation, Certified Montessori Trainer" value={certifications} onChange={e => setCertifications(e.target.value)} />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" className="flex-1 bg-orange-500 hover:bg-orange-600" disabled={isAdding}>
                  {isAdding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  {editingId ? "Update Member" : "Save Member"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Info Callout explaining the ranking order */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3 text-slate-700">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-slate-900 mb-0.5">Automated Hierarchy &amp; Sorting:</p>
          <p className="text-slate-600">
            Profiles are automatically sorted on the website by rank:
            <span className="inline-block mx-1 font-semibold text-amber-800">1. Director (Top)</span> ➡️ 
            <span className="inline-block mx-1 font-semibold text-blue-800">2. Coordinator (Middle)</span> ➡️ 
            <span className="inline-block mx-1 font-semibold text-orange-800">3. Faculty Teachers (Base)</span>.
            Simply assign or edit their role to include &quot;Director&quot; or &quot;Coordinator&quot;.
          </p>
        </div>
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>
        ) : teachers.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed text-slate-500">
            No team members found. Click &quot;Add Member&quot; to create one.
          </div>
        ) : (
          teachers.map(teacher => {
            const rank = getTeacherRank(teacher.role)
            return (
              <Card 
                key={teacher.id} 
                className={`shadow-sm border transition-shadow hover:shadow-md ${
                  rank === "director" 
                    ? "border-amber-300 ring-1 ring-amber-200 bg-amber-50/10" 
                    : rank === "coordinator" 
                    ? "border-blue-200 ring-1 ring-blue-100 bg-blue-50/10" 
                    : "border-slate-200"
                }`}
              >
                <CardHeader className="pb-3 border-b bg-slate-50/70">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 ${
                        rank === "director" 
                          ? "border-amber-400 bg-amber-50" 
                          : rank === "coordinator" 
                          ? "border-blue-400 bg-blue-50" 
                          : "border-orange-300 bg-orange-50"
                      }`}>
                        {teacher.image_url ? (
                          <img src={teacher.image_url} alt={teacher.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className={`w-full h-full flex items-center justify-center font-bold text-base ${
                            rank === "director" 
                              ? "text-amber-700 bg-amber-100" 
                              : rank === "coordinator" 
                              ? "text-blue-700 bg-blue-100" 
                              : "text-orange-700 bg-orange-100"
                          }`}>
                            {teacher.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg leading-tight">{teacher.name}</CardTitle>
                        <CardDescription className="font-medium text-slate-700 mt-0.5">
                          {teacher.role || "Faculty"}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button onClick={() => openEditModal(teacher)} variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button onClick={() => handleDelete(teacher.id)} variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Rank Badge */}
                  <div className="pt-2">
                    {renderRankBadge(teacher.role)}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase">Assigned Course</p>
                    <p className="font-medium text-slate-700 text-sm">{getCourseName(teacher.course_id)}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase">Experience</p>
                      <p className="truncate text-slate-700 text-sm">{teacher.experience || "-"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase">Qualifications</p>
                      <p className="truncate text-slate-700 text-sm">{teacher.qualifications || "-"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
