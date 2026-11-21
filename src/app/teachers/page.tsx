import { createClient } from "@/lib/supabase/server"
import { GraduationCap, Crown, Compass, Users } from "lucide-react"
import Image from "next/image"
import { TeacherCard } from "@/components/teacher-card"
import { sortTeachersByRank, groupTeachersByRank } from "@/lib/teacher-rank"

export const revalidate = 60

export default async function TeachersPage() {
  const supabase = await createClient()

  // Fetch all data in parallel
  const [
    { data: contentData },
    { data: rawTeachers, error }
  ] = await Promise.all([
    supabase.from('page_content').select('*').eq('page', 'teachers'),
    supabase.from('teacher_profiles').select(`*, courses (title)`)
  ])

  const hero = contentData?.find((c) => c.id === 'teachers_hero')?.content || {
    title: "Our Expert Teachers & Mentors",
    description: "Meet the passionate educators and leaders dedicated to nurturing your child's creativity and cognitive growth."
  }

  // Sort and group teachers by hierarchical rank: Director -> Coordinator -> Teachers
  const sortedTeachers = sortTeachersByRank(rawTeachers || [])
  const { directors, coordinators, teachers, hasHierarchy } = groupTeachersByRank(sortedTeachers)

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="bg-orange-50/80 py-20 border-b border-orange-100 relative overflow-hidden">
        {hero.image_url && (
          <div className="absolute inset-0 z-0 opacity-20">
            <Image src={hero.image_url} alt="Teachers" fill sizes="100vw" className="object-cover" />
          </div>
        )}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-sm font-semibold mb-4 border border-orange-200">
            <Users className="w-4 h-4 text-orange-600" />
            Leadership & Faculty Team
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900 tracking-tight" style={{ color: hero.title_color, fontFamily: hero.title_font }}>
            {hero.title}
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-4 whitespace-pre-line leading-relaxed max-w-2xl mx-auto" style={{ color: hero.description_color, fontFamily: hero.description_font }}>
            {hero.description}
          </p>
        </div>
      </section>

      {/* Main Content Section */}
      <section className="py-20 bg-white min-h-[50vh]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {sortedTeachers.length === 0 ? (
            <div className="text-center text-slate-500 py-16 max-w-md mx-auto bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-8">
              <GraduationCap className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">Profiles Coming Soon</h3>
              <p className="text-slate-500 text-sm">Teacher profiles are being updated. Check back soon!</p>
            </div>
          ) : hasHierarchy ? (
            // Hierarchical Presentation: Director Top, Coordinator Middle, Teachers Base
            <div className="space-y-20">
              {/* 1. Leadership / Director Tier */}
              {directors.length > 0 && (
                <div className="space-y-8">
                  <div className="text-center max-w-xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold tracking-wider uppercase border border-amber-200 mb-3">
                      <Crown className="w-4 h-4 text-amber-600" />
                      Executive Leadership
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Branch Leadership & Direction</h2>
                    <p className="text-slate-500 text-sm mt-1">Guiding the academic vision and child development standards</p>
                  </div>

                  <div className={`grid gap-8 justify-center ${directors.length === 1 ? "max-w-md mx-auto" : "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto"}`}>
                    {directors.map((director: any, idx: number) => (
                      <TeacherCard key={director.id || idx} teacher={director} featured={true} />
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Branch Coordinator Tier */}
              {coordinators.length > 0 && (
                <div className="space-y-8 pt-6 border-t border-slate-100">
                  <div className="text-center max-w-xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-blue-900 text-xs font-bold tracking-wider uppercase border border-blue-200 mb-3">
                      <Compass className="w-4 h-4 text-blue-600" />
                      Academic & Branch Coordination
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Coordination & Management</h2>
                    <p className="text-slate-500 text-sm mt-1">Overseeing daily learning curricula, operations, and student support</p>
                  </div>

                  <div className={`grid gap-8 justify-center ${coordinators.length === 1 ? "max-w-md mx-auto" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
                    {coordinators.map((coordinator: any, idx: number) => (
                      <TeacherCard key={coordinator.id || idx} teacher={coordinator} />
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Faculty Teachers Tier */}
              {teachers.length > 0 && (
                <div className="space-y-8 pt-6 border-t border-slate-100">
                  <div className="text-center max-w-xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 text-orange-900 text-xs font-bold tracking-wider uppercase border border-orange-200 mb-3">
                      <GraduationCap className="w-4 h-4 text-orange-600" />
                      Faculty & Educators
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Creative Educators & Specialists</h2>
                    <p className="text-slate-500 text-sm mt-1">Experienced and caring teachers guiding each workshop and class</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {teachers.map((teacher: any, idx: number) => (
                      <TeacherCard key={teacher.id || idx} teacher={teacher} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Default unified sorted grid when no specific hierarchy is detected
            <div>
              <div className="text-center max-w-xl mx-auto mb-12">
                <h2 className="text-3xl font-bold text-slate-900">Our Dedicated Teachers & Mentors</h2>
                <p className="text-slate-500 text-sm mt-2">Nurturing curiosity, imagination, and practical life skills</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {sortedTeachers.map((teacher: any, index: number) => (
                  <TeacherCard key={teacher.id || index} teacher={teacher} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
