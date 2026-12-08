import { notFound, permanentRedirect } from "next/navigation";
import { getPost } from "@/lib/blog";
import { getSitePrefix } from "@/lib/site-prefix";

// Les articles WordPress avaient leur adresse à la racine (www.../mon-article/).
// On garde ces liens en les redirigeant vers /blog/mon-article.
export default async function LegacyPostRedirect({ params }) {
  const post = await getPost(params.slug);
  if (!post) notFound();
  permanentRedirect(`${getSitePrefix()}/blog/${post.slug}`);
}
