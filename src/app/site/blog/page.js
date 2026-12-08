import { getPosts } from "@/lib/blog";
import { getSitePrefix } from "@/lib/site-prefix";
import { CtaBand, PageHero } from "@/components/site/ui";
import PostCard from "@/components/site/PostCard";

export const metadata = { title: "Blog" };
export const revalidate = 3600;

export default async function BlogPage() {
  const prefix = getSitePrefix();
  const posts = await getPosts();
  return (
    <>
      <PageHero prefix={prefix} crumb="Blog" title="Le blog" text="Conseils pour réussir vos examens d'allemand, préparer vos études en Allemagne et progresser plus vite." />
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        {posts.length === 0 ? (
          <p className="text-center text-gray-500 py-20">Les articles arrivent bientôt.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.slug} post={p} prefix={prefix} />)}
          </div>
        )}
      </section>
      <CtaBand prefix={prefix} />
    </>
  );
}
