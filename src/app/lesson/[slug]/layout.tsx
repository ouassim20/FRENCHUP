export async function generateStaticParams() {
  if (process.env.GITHUB_PAGES !== "true") {
    return [{ slug: "present-indicatif" }];
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    throw new Error("GitHub Pages requires the public Supabase build variables.");
  }

  const response = await fetch(
    `${supabaseUrl}/rest/v1/lessons?select=slug&published=eq.true&order=order_index&limit=1000`,
    { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } },
  );
  if (!response.ok) {
    throw new Error(`Unable to load lesson paths (${response.status}).`);
  }

  const lessons = await response.json() as Array<{ slug: string }>;
  return lessons.map(({ slug }) => ({ slug }));
}

export default function LessonSlugLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
