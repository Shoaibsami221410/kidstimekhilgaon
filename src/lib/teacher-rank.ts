export type TeacherRank = 'director' | 'coordinator' | 'teacher';

export interface RankMetadata {
  rank: TeacherRank;
  label: string;
  shortLabel: string;
  badgeText: string;
  badgeBg: string;
  badgeTextColor: string;
  borderClass: string;
  avatarRing: string;
  cardHighlight: string;
  accentColor: string;
}

export const RANK_ORDER: Record<TeacherRank, number> = {
  director: 1,
  coordinator: 2,
  teacher: 3,
};

export const RANK_METADATA: Record<TeacherRank, RankMetadata> = {
  director: {
    rank: 'director',
    label: 'Branch Director / Leadership',
    shortLabel: 'Director',
    badgeText: 'Executive Director',
    badgeBg: 'bg-amber-100 border-amber-300 text-amber-900',
    badgeTextColor: 'text-amber-800',
    borderClass: 'border-amber-300 shadow-xl shadow-amber-500/10 ring-2 ring-amber-400/20 bg-gradient-to-b from-amber-50/40 via-white to-white',
    avatarRing: 'border-amber-300 ring-4 ring-amber-100',
    cardHighlight: 'border-t-4 border-t-amber-500',
    accentColor: 'text-amber-600',
  },
  coordinator: {
    rank: 'coordinator',
    label: 'Branch / Academic Coordinator',
    shortLabel: 'Coordinator',
    badgeText: 'Coordinator',
    badgeBg: 'bg-blue-100 border-blue-200 text-blue-900',
    badgeTextColor: 'text-blue-800',
    borderClass: 'border-blue-200 shadow-lg shadow-blue-500/10 ring-1 ring-blue-300/30 bg-gradient-to-b from-blue-50/30 via-white to-white',
    avatarRing: 'border-blue-300 ring-4 ring-blue-50',
    cardHighlight: 'border-t-4 border-t-blue-500',
    accentColor: 'text-blue-600',
  },
  teacher: {
    rank: 'teacher',
    label: 'Faculty / Subject Teacher',
    shortLabel: 'Teacher',
    badgeText: 'Faculty Educator',
    badgeBg: 'bg-orange-100 border-orange-200 text-orange-900',
    badgeTextColor: 'text-orange-700',
    borderClass: 'border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-slate-300/50 bg-white',
    avatarRing: 'border-orange-50 ring-4 ring-orange-50/50',
    cardHighlight: 'border-t-4 border-t-orange-400',
    accentColor: 'text-orange-500',
  },
};

/**
 * Determines the rank of a teacher profile based on their role/title.
 */
export function getTeacherRank(role?: string | null): TeacherRank {
  if (!role) return 'teacher';
  const lower = role.toLowerCase().trim();

  // Director / Leadership keywords
  if (
    lower.includes('director') ||
    lower.includes('directress') ||
    lower.includes('managing director') ||
    lower.includes('founder') ||
    lower.includes('principal') ||
    lower.includes('head of branch') ||
    lower.includes('branch head') ||
    lower.includes('chairman') ||
    lower.includes('chairperson') ||
    lower.includes('ceo') ||
    lower.includes('পরিচালক')
  ) {
    return 'director';
  }

  // Coordinator / Administration keywords
  if (
    lower.includes('coordinator') ||
    lower.includes('co-ordinator') ||
    lower.includes('co ordinator') ||
    lower.includes('in-charge') ||
    lower.includes('incharge') ||
    lower.includes('branch coordinator') ||
    lower.includes('academic coordinator') ||
    lower.includes('lead teacher') ||
    lower.includes('head teacher') ||
    lower.includes('সমন্বয়কারী')
  ) {
    return 'coordinator';
  }

  return 'teacher';
}

/**
 * Sorts teacher profiles hierarchically:
 * 1. Director(s)
 * 2. Coordinator(s)
 * 3. Teachers / Educators
 */
export function sortTeachersByRank<T extends { role?: string | null; created_at?: string }>(teachers: T[]): T[] {
  if (!teachers || teachers.length === 0) return [];

  return [...teachers].sort((a, b) => {
    const rankA = RANK_ORDER[getTeacherRank(a.role)];
    const rankB = RANK_ORDER[getTeacherRank(b.role)];

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    // Secondary sort: preserve order or created_at
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return dateA - dateB;
  });
}

/**
 * Groups teachers into hierarchical sections.
 */
export function groupTeachersByRank<T extends { role?: string | null }>(teachers: T[]) {
  const directors: T[] = [];
  const coordinators: T[] = [];
  const generalTeachers: T[] = [];

  for (const t of teachers) {
    const rank = getTeacherRank(t.role);
    if (rank === 'director') directors.push(t);
    else if (rank === 'coordinator') coordinators.push(t);
    else generalTeachers.push(t);
  }

  return {
    directors,
    coordinators,
    teachers: generalTeachers,
    hasHierarchy: directors.length > 0 || coordinators.length > 0,
  };
}
