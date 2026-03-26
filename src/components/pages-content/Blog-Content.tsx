/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CommentsSec from '@/components/CommentsSec';
import Navbar from '@/components/Navbar';
import BlogCardSkeleton from '@/components/BlogCardSkeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { db } from '@/firebase/firebaseConfig';
import { collection, doc, getDocs, increment, updateDoc, deleteDoc } from 'firebase/firestore';
import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import {
  Heart, ThumbsDown, MessageCircle, MoreVertical, Pencil, Trash2,
  ArrowRight, BookOpen, Search, Eye, Clock, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { UseAuthStore } from '@/store/useAuthStore';
import { ToastContainer, toast } from 'react-toastify';
import Image from 'next/image';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const BLOGS_PER_PAGE = 6;

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatDate = (d: string) => {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return new Date(`${y}-${m}-${day}`).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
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

// ─── Component ──────────────────────────────────────────────────────────────

const BlogContent = () => {
  const router = useRouter();
  const { user } = UseAuthStore((state) => state);
  const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  const ADMIN_ID = process.env.NEXT_PUBLIC_ADMIN_ID;
  const isAdmin = user?.email === ADMIN_EMAIL && user?.uid === ADMIN_ID;

  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedBlogs, setLikedBlogs] = useState<Record<string, boolean>>({});
  const [dislikedBlogs, setDislikedBlogs] = useState<Record<string, boolean>>({});
  const [expandedBlogId, setExpandedBlogId] = useState<string | null>(null);

  // Search + filter state
  const [rawSearch, setRawSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // ── Debounce search ────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(rawSearch.trim().toLowerCase());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  // Reset page when tag changes
  useEffect(() => { setCurrentPage(1); }, [activeTag]);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchBlogs = async () => {
    try {
      const snapshot = await getDocs(collection(db, "blogs"));
      setBlogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBlogs(); }, []);

  // ── Derived: all unique tags ───────────────────────────────────────────────
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    blogs.forEach(b => {
      if (Array.isArray(b.tags)) b.tags.forEach((t: string) => tagSet.add(t));
    });
    return Array.from(tagSet).sort();
  }, [blogs]);

  // ── Filtered blogs ────────────────────────────────────────────────────────
  const filteredBlogs = useMemo(() => {
    let result = blogs;

    // Tag filter
    if (activeTag) {
      result = result.filter(b => Array.isArray(b.tags) && b.tags.includes(activeTag));
    }

    // Search filter
    if (debouncedSearch) {
      result = result.filter(b =>
        b.title?.toLowerCase().includes(debouncedSearch) ||
        b.description?.toLowerCase().replace(/[#*`_~>\[\]!]/g, '').includes(debouncedSearch)
      );
    }

    return result;
  }, [blogs, activeTag, debouncedSearch]);

  // ── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / BLOGS_PER_PAGE));
  const paginatedBlogs = filteredBlogs.slice(
    (currentPage - 1) * BLOGS_PER_PAGE,
    currentPage * BLOGS_PER_PAGE,
  );

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleDelete = async (blogId: string) => {
    try {
      await deleteDoc(doc(db, "blogs", blogId));
      await fetchBlogs();
      toast.success("Blog deleted successfully");
    } catch { /* ignore */ }
  };

  const handleLike = async (blogId: string) => {
    const liked = likedBlogs[blogId] || false;
    const blogRef = doc(db, "blogs", blogId);
    setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, likes: b.likes + (liked ? -1 : 1) } : b));
    setLikedBlogs(prev => ({ ...prev, [blogId]: !liked }));
    try {
      await updateDoc(blogRef, { likes: increment(liked ? -1 : 1) });
      if (dislikedBlogs[blogId]) {
        await updateDoc(blogRef, { dislikes: increment(-1) });
        setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, dislikes: b.dislikes - 1 } : b));
        setDislikedBlogs(prev => ({ ...prev, [blogId]: false }));
      }
    } catch {
      setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, likes: b.likes - (liked ? -1 : 1) } : b));
      setLikedBlogs(prev => ({ ...prev, [blogId]: liked }));
    }
  };

  const handleDislike = async (blogId: string) => {
    const disliked = dislikedBlogs[blogId] || false;
    const blogRef = doc(db, "blogs", blogId);
    setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, dislikes: b.dislikes + (disliked ? -1 : 1) } : b));
    setDislikedBlogs(prev => ({ ...prev, [blogId]: !disliked }));
    try {
      await updateDoc(blogRef, { dislikes: increment(disliked ? -1 : 1) });
      if (likedBlogs[blogId]) {
        await updateDoc(blogRef, { likes: increment(-1) });
        setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, likes: b.likes - 1 } : b));
        setLikedBlogs(prev => ({ ...prev, [blogId]: false }));
      }
    } catch {
      setBlogs(prev => prev.map(b => b.id === blogId ? { ...b, dislikes: b.dislikes - (disliked ? -1 : 1) } : b));
      setDislikedBlogs(prev => ({ ...prev, [blogId]: disliked }));
    }
  };

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="mb-10">
            <div className="h-8 w-48 bg-muted animate-pulse rounded-md mb-2" />
            <div className="h-4 w-24 bg-muted animate-pulse rounded-md" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </>
    );
  }

  // ── Empty state (no blogs at all) ──────────────────────────────────────────
  if (blogs.length === 0) {
    return (
      <>
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
          <BookOpen className="size-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No posts yet</h2>
          <p className="text-muted-foreground">Check back soon for new articles.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <ToastContainer position="top-center" theme="colored" />

      <div className="container mx-auto px-4 py-12">
        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-1">All Articles</h1>
          <p className="text-muted-foreground">{blogs.length} post{blogs.length !== 1 ? 's' : ''} published</p>
        </div>

        {/* ── Search Bar ── */}
        <div className="relative mb-6 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search articles by title or content..."
            value={rawSearch}
            onChange={e => setRawSearch(e.target.value)}
            className="pl-9 h-11"
            aria-label="Search articles"
          />
        </div>

        {/* ── Tag Filters ── */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setActiveTag(null)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${
                activeTag === null
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
              }`}
            >
              All
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${
                  activeTag === tag
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* ── No Results ── */}
        {filteredBlogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <Search className="size-12 text-muted-foreground" />
            <h2 className="text-xl font-semibold">No results found</h2>
            <p className="text-muted-foreground text-sm max-w-sm">
              Try adjusting your search or removing the active tag filter.
            </p>
            <Button
              variant="outline"
              onClick={() => { setRawSearch(""); setActiveTag(null); }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            {/* ── Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedBlogs.map((blog) => {
                const readingTime = calcReadingTime(blog.description || "");
                const views = blog.views ?? 0;

                return (
                  <Card
                    key={blog.id}
                    className="group overflow-hidden border-border/60 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 flex flex-col"
                  >
                    {/* Image */}
                    <div className="relative overflow-hidden aspect-[16/9]">
                      {blog.pic ? (
                        <Image
                          src={blog.pic}
                          alt={blog.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                          <span className="text-4xl opacity-30">📝</span>
                        </div>
                      )}
                      {isAdmin && (
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="icon"
                                variant="secondary"
                                className="h-8 w-8 bg-background/90 backdrop-blur-sm border-0 hover:bg-background"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem
                                onClick={() => router.push(`/create-blog?blogId=${blog.id}`)}
                                className="gap-2 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(blog.id)}
                                className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </div>

                    <CardContent className="p-5 flex flex-col flex-1">
                      {/* Date + reading time + views */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2 flex-wrap">
                        <span>{formatDate(blog.currentDate)} · By Roman</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {readingTime} min read
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {formatViews(views)}
                        </span>
                      </div>

                      {/* Title */}
                      <h2 className="font-semibold text-foreground text-lg leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {blog.title}
                      </h2>

                      {/* Description */}
                      <p className="text-muted-foreground text-sm line-clamp-3 mb-3 flex-1">
                        {blog.description?.replace(/[#*`_~>\[\]!]/g, '').slice(0, 120)}...
                      </p>

                      {/* Tags */}
                      {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {blog.tags.map((tag: string) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-xs px-2 py-0.5 cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                              onClick={() => setActiveTag(tag)}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-border/50">
                        <div className="flex items-center gap-3">
                          {/* Like */}
                          <button
                            onClick={() => handleLike(blog.id)}
                            className="flex items-center gap-1.5 text-sm transition-colors text-muted-foreground hover:text-rose-500"
                            aria-label="Like"
                          >
                            <Heart
                              className={`w-4 h-4 transition-all ${likedBlogs[blog.id] ? 'fill-rose-500 text-rose-500 scale-110' : ''}`}
                            />
                            <span className={likedBlogs[blog.id] ? 'text-rose-500 font-medium' : ''}>{blog.likes ?? 0}</span>
                          </button>
                          {/* Dislike */}
                          <button
                            onClick={() => handleDislike(blog.id)}
                            className="flex items-center gap-1.5 text-sm transition-colors text-muted-foreground hover:text-foreground"
                            aria-label="Dislike"
                          >
                            <ThumbsDown
                              className={`w-4 h-4 transition-all ${dislikedBlogs[blog.id] ? 'fill-foreground text-foreground scale-110' : ''}`}
                            />
                            <span>{blog.dislikes ?? 0}</span>
                          </button>
                          {/* Comment */}
                          <button
                            onClick={() => setExpandedBlogId(expandedBlogId === blog.id ? null : blog.id)}
                            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Comments"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                        </div>

                        <Link href={`/blogPost/${blog.id}`}>
                          <Badge
                            variant="outline"
                            className="gap-1 cursor-pointer hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors text-xs py-1"
                          >
                            Read <ArrowRight className="w-3 h-3" />
                          </Badge>
                        </Link>
                      </div>
                    </CardContent>

                    {expandedBlogId === blog.id && (
                      <CommentsSec blogId={blog.id} closeFunc={() => setExpandedBlogId(null)} />
                    )}
                  </Card>
                );
              })}
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-12">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </Button>

                <span className="text-sm text-muted-foreground">
                  Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
                  <span className="font-medium text-foreground">{totalPages}</span>
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="gap-1.5"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default BlogContent;
