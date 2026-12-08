import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { getPost, getPosts, readingTime } from "@/lib/blog";
import { getSitePrefix } from "@/lib/site-prefix";
import { CtaBand } from "@/components/site/ui";
import PostCard, { formatDate } from "@/components/site/PostCard";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const post = await getPost(params.slug);
  if (!post) return { title: "Article introuvable" };
  return { title: post.title, description: post.excerpt, openGraph: post.image ? { images: [post.image] } : undefined };
}

export default async function BlogPostPage({ params }) {
  const prefix = getSitePrefix();
  const post = await getPost(params.slug);
  if (!post) notFound();
  const others = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <section className="bg-[#003366] text-white">
        <div className="max-w-4xl mx-auto px-6 pt-12 pb-28">
          <Link href={`${prefix}/blog`} className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"><ArrowLeft size={16} /> Tous les articles</Link>
          <span className="mt-6 inline-block rounded-full bg-[#D4AF37] text-[#003366] text-xs font-bold px-3 py-1">{post.category}</span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-tight">{post.title}</h1>
          <div className="mt-6 flex flex-wrap gap-5 text-sm text-white/70">
            <span className="flex items-center gap-2"><CalendarDays size={16} /> {formatDate(post.date)}</span>
            <span className="flex items-center gap-2"><Clock size={16} /> {readingTime(post.html)} min de lecture</span>
          </div>
        </div>
      </section>
      <article className="max-w-4xl mx-auto px-6 -mt-20">
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt="" className="w-full aspect-[16/9] object-cover rounded-3xl shadow-2xl" />
        )}
        <div className="site-prose mt-12" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      {others.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pt-20">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#003366]">À lire aussi</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => <PostCard key={p.slug} post={p} prefix={prefix} />)}
          </div>
        </section>
      )}
      <CtaBand prefix={prefix} />
    </>
  );
}
