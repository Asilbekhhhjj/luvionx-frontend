import { isSupabaseConfigured, supabase } from './supabaseClient';

export interface AcademicUniversitySource {
  id: number;
  name: string;
  domain: string;
  region: string;
  status: number;
  faculties: Array<{ name: string; directions: string[] }>;
  groups: string[];
}

type RegionRow = { id: number; name: string };
type UniversityRow = { id: number; name: string; domain: string | null; region_id: number; status: number };
type FacultyRow = { id: number; name: string; university_id: number; status: number };
type DepartmentRow = { id: number; name: string; faculty_id: number; status: number };

export async function loadAcademicSource(fallback: AcademicUniversitySource[]) {
  if (!isSupabaseConfigured || !supabase) return fallback;

  const [regionsResult, universitiesResult, facultiesResult, departmentsResult] = await Promise.all([
    supabase.from('regions').select('id,name').eq('status', 1),
    supabase.from('universities').select('id,name,domain,region_id,status').eq('status', 1),
    supabase.from('faculties').select('id,name,university_id,status').eq('status', 1),
    supabase.from('departments').select('id,name,faculty_id,status').eq('status', 1),
  ]);

  if (regionsResult.error || universitiesResult.error || facultiesResult.error || departmentsResult.error) {
    return fallback;
  }

  const regions = (regionsResult.data ?? []) as RegionRow[];
  const universities = (universitiesResult.data ?? []) as UniversityRow[];
  const faculties = (facultiesResult.data ?? []) as FacultyRow[];
  const departments = (departmentsResult.data ?? []) as DepartmentRow[];

  if (universities.length === 0) return fallback;

  return universities.map((university) => {
    const universityFaculties = faculties.filter((faculty) => faculty.university_id === university.id);
    const regionName = regions.find((region) => region.id === university.region_id)?.name ?? 'Noma\'lum viloyat';

    return {
      id: university.id,
      name: university.name,
      domain: university.domain ?? '',
      region: regionName,
      status: university.status,
      groups: [],
      faculties: universityFaculties.map((faculty) => ({
        name: faculty.name,
        directions: departments
          .filter((department) => department.faculty_id === faculty.id)
          .map((department) => department.name),
      })),
    } satisfies AcademicUniversitySource;
  });
}

export async function createUniversitySource(name: string, region: string, domain = '') {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data: regionRow, error: regionError } = await supabase
    .from('regions')
    .upsert({ name: region, status: 1 }, { onConflict: 'name' })
    .select('id')
    .maybeSingle();

  if (regionError || !regionRow) return null;

  const { data, error } = await supabase
    .from('universities')
    .insert({ name, domain, region_id: regionRow.id, status: 1 })
    .select('id,name,domain,status')
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function disableUniversitySource(id: number) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('universities').update({ status: 0 }).eq('id', id);
}
