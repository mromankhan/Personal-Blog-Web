import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import ViewTracker from '@/components/ViewTracker';
import ShareButton from '@/components/ShareButton';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, User2, Clock, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { db } from '@/firebase/firebaseConfig';
import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BlogPost {
  id: string;
  title: string;
  description: string;
  pic: string;
  currentDate: string;
  likes: number;
  dislikes: number;
  views?: number;
  tags?: string[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (d: string): string => {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return new Date(`${y}-${m}-${day}`).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
};

const calcReadingTime = (text: string): number => {
  const clean = text.replace(/[#*`_~>\[\]!]/g, '');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const formatViews = (n: number): string => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
};

const plainText = (markdown: string): string =>
  markdown.replace(/[#*`_~>\[\]!]/g, '').replace(/\n+/g, ' ').trim();

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;

  try {
    const blogSnap = await getDoc(doc(db, "blogs", id));
    if (!blogSnap.exists()) {
      return { title: "Post Not Found" };
    }
    const blog = { id: blogSnap.id, ...blogSnap.data() } as BlogPost;
    const description = plainText(blog.description).slice(0, 160);

    return {
      title: blog.title,
      description,
      openGraph: {
        title: blog.title,
        description,
        images: [{ url: blog.pic }],
        type: "article",
      },
      twitter: {
        card: "summary_large_image",
        title: blog.title,
        description,
        images: [blog.pic],
      },
    };
  } catch {
    return { title: "Roman's Blog" };
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function BlogDetailPage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://romans-blog.vercel.app';
  const fullUrl = `${BASE_URL}/blogPost/${id}`;

  // Fetch main blog
  let blog: BlogPost | null = null;
  try {
    const blogSnap = await getDoc(doc(db, "blogs", id));
    if (blogSnap.exists()) {
      blog = { id: blogSnap.id, ...blogSnap.data() } as BlogPost;
    }
  } catch {
    // fall through to 404 state
  }

  // ── 404 State ──────────────────────────────────────────────────────────────
  if (!blog) {
    return (
      <>
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
          <h2 className="text-xl font-semibold">Post not found</h2>
          <p className="text-muted-foreground">This article may have been removed.</p>
          <Link href="/blog">
            <Button variant="outline">Back to Blog</Button>
          </Link>
        </div>
      </>
    );
  }

  const readingTime = calcReadingTime(blog.description);
  const views = blog.views ?? 0;

  // Fetch related blogs (same tags)
  let relatedBlogs: BlogPost[] = [];
  if (Array.isArray(blog.tags) && blog.tags.length > 0) {
    try {
      const relatedQuery = query(
        collection(db, "blogs"),
        where("tags", "array-contains-any", blog.tags),
        limit(4),
      );
      const relatedSnap = await getDocs(relatedQuery);
      relatedBlogs = relatedSnap.docs
        .map(d => ({ id: d.id, ...d.data() } as BlogPost))
        .filter(b => b.id !== id)
        .slice(0, 3);
    } catch {
      // non-critical — just show nothing
    }
  }

  return (
    <>
      <Navbar />

      {/* Invisible view tracker — client component */}
      <ViewTracker blogId={id} />

      <article className="container mx-auto px-4 py-10 max-w-3xl">
        {/* Back */}
        <Link href="/blog">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 mb-8 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" /> All Articles
          </Button>
        </Link>

        {/* Tags */}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {blog.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6">
          {blog.title}
        </h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b border-border">
          <span className="flex items-center gap-1.5">
            <User2 className="w-4 h-4" /> By Roman
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4" /> {formatDate(blog.currentDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> {readingTime} min read
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" /> {formatViews(views)} views
          </span>

          {/* Share button */}
          <div className="ml-auto">
            <ShareButton title={blog.title} url={fullUrl} />
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-10 border border-border">
          {blog.pic ? (
            <Image
              src={blog.pic}
              alt={blog.title}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-6xl opacity-20">📝</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div
          className="prose prose-neutral dark:prose-invert max-w-none
            prose-headings:font-bold prose-headings:text-foreground
            prose-p:text-muted-foreground prose-p:leading-relaxed
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
            prose-pre:bg-secondary prose-pre:border prose-pre:border-border
            prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground
            prose-strong:text-foreground prose-img:rounded-xl prose-img:border prose-img:border-border"
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {blog.description}
          </ReactMarkdown>
        </div>

        {/* ── Related Articles ── */}
        {relatedBlogs.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border">
            <h2 className="text-xl font-bold text-foreground mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedBlogs.map(related => (
                <Link key={related.id} href={`/blogPost/${related.id}`} className="group">
                  <Card className="overflow-hidden border-border/60 hover:border-primary/30 hover:shadow-md transition-all duration-200 h-full">
                    <div className="relative aspect-[16/9] overflow-hidden">
                      {related.pic ? (
                        <Image
                          src={related.pic}
                          alt={related.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                          <span className="text-3xl opacity-20">📝</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground mb-1.5">
                        {formatDate(related.currentDate)}
                      </p>
                      <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                        {related.title}
                      </h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
