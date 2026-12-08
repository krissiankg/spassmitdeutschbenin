import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";

export function formatDate(d) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Porto-Novo" });
}

export default function PostCard({ post, prefix }) {
  const href = `${prefix}/blog/${post.slug}`;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all">
      <Link href={href} className="block aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#003366] to-[#00509e]">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-white/90 text-2xl font-extrabold">Spass Mit Deutsch</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="rounded-full bg-[#D4AF37]/15 text-[#8a6d12] font-bold px-3 py-1">{post.category}</span>
          <span className="flex items-center gap-1"><CalendarDays size={14} /> {formatDate(post.date)}</span>
        </div>
        <h3 className="mt-4 text-lg font-bold text-[#003366] leading-snug group-hover:text-[#00509e]">
          <Link href={href}>{post.title}</Link>
        </h3>
        {post.excerpt && <p className="mt-3 text-sm text-gray-600 line-clamp-3">{post.excerpt}</p>}
        <Link href={href} className="mt-auto pt-5 inline-flex items-center gap-2 text-sm font-bold text-[#003366] group-hover:gap-3 transition-all">
          Lire l&apos;article <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
