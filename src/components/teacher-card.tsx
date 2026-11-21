import Image from "next/image"
import { GraduationCap, Award, BookOpen, Crown, Compass } from "lucide-react"
import { getTeacherRank, RANK_METADATA } from "@/lib/teacher-rank"

export interface TeacherCardProps {
  teacher: {
    id?: string
    name: string
    role?: string | null
    image_url?: string | null
    qualifications?: string | null
    experience?: string | null
    certifications?: string | null
    courses?: { title: string } | null
    course_id?: string | null
  }
  featured?: boolean
}

export function TeacherCard({ teacher, featured = false }: TeacherCardProps) {
  const rank = getTeacherRank(teacher.role)
  const meta = RANK_METADATA[rank]

  const getRankBadge = () => {
    switch (rank) {
      case "director":
        return (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-100/90 text-amber-900 border border-amber-300 shadow-sm">
            <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500/20" />
            Executive Director
          </span>
        )
      case "coordinator":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-blue-100/90 text-blue-900 border border-blue-200 shadow-sm">
            <Compass className="w-3.5 h-3.5 text-blue-600" />
            Branch Coordinator
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-orange-50 text-orange-800 border border-orange-200">
            <GraduationCap className="w-3.5 h-3.5 text-orange-500" />
            Faculty Educator
          </span>
        )
    }
  }

  // Get initials for avatar fallback
  const getInitials = (nameStr: string) => {
    if (!nameStr) return "KT"
    const parts = nameStr.trim().split(/\s+/)
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }

  return (
    <div
      className={`relative rounded-3xl p-8 border transition-all duration-300 hover:-translate-y-1.5 ${
        meta.borderClass
      } ${featured ? "ring-2 ring-amber-400/40 shadow-2xl" : ""}`}
    >
      {/* Top Rank Badge */}
      <div className="flex justify-center mb-6">
        {getRankBadge()}
      </div>

      {/* Avatar Container */}
      <div
        className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 mx-auto overflow-hidden border-4 shadow-sm relative ${
          meta.avatarRing
        } ${
          rank === "director"
            ? "bg-amber-50"
            : rank === "coordinator"
            ? "bg-blue-50"
            : "bg-orange-50"
        }`}
      >
        {teacher.image_url ? (
          <Image
            src={teacher.image_url}
            alt={teacher.name}
            fill
            sizes="128px"
            className="object-cover"
          />
        ) : (
          <div
            className={`w-full h-full flex items-center justify-center font-bold text-2xl ${
              rank === "director"
                ? "bg-amber-100 text-amber-800"
                : rank === "coordinator"
                ? "bg-blue-100 text-blue-800"
                : "bg-orange-100 text-orange-700"
            }`}
          >
            {getInitials(teacher.name)}
          </div>
        )}
      </div>

      {/* Teacher Name */}
      <h3 className="text-2xl font-bold text-slate-900 text-center mb-2">
        {teacher.name}
      </h3>

      {/* Role / Subtitle */}
      {teacher.courses ? (
        <p className={`font-bold text-center mb-6 text-lg ${meta.accentColor}`}>
          {teacher.courses.title} Teacher
        </p>
      ) : (
        <p className={`font-semibold text-center mb-6 text-lg ${meta.accentColor}`}>
          {teacher.role || "Creative Educator"}
        </p>
      )}

      {/* Credentials and Details */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        {teacher.qualifications && (
          <div className="flex items-start gap-3">
            <GraduationCap className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Qualifications
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {teacher.qualifications}
              </p>
            </div>
          </div>
        )}

        {teacher.experience && (
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Experience
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {teacher.experience}
              </p>
            </div>
          </div>
        )}

        {teacher.certifications && (
          <div className="flex items-start gap-3">
            <Award className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Specialization / Philosophy
              </p>
              <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">
                {teacher.certifications}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
