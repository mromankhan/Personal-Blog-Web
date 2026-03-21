/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { db } from '@/firebase/firebaseConfig';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Loader2, Heart, ArrowRight, Trophy } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

const medals = ['🥇', '🥈', '🥉'];

const TopBlogsSection = () => {
  const [topBlogs, setTopBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopBlogs = async () => {
      try {
        const blogsRef = collection(db, "blogs");
        const q = query(blogsRef, orderBy("likes", "desc"), limit(3));
        const querySnapshot = await getDocs(q);
        const fetchedBlogs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTopBlogs(fetchedBlogs);
      } catch (error) {
        console.log("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTopBlogs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (topBlogs.length === 0) return null;

  return (
    <section className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <div className="flex items-center gap-2 text-primary font-medium text-sm mb-2">
              <Trophy className="w-4 h-4" />
              Most Loved
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">Top Blog Posts</h2>
            <p className="text-muted-foreground mt-2">Handpicked by our readers — the most liked articles</p>
          </div>
          <Link href="/blog">
            <Button variant="outline" className="gap-2 shrink-0">
              View all posts <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topBlogs.map((blog, index) => (
            <Card key={blog.id} className="group overflow-hidden border-border/60 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
              {/* Image */}
              <div className="relative overflow-hidden aspect-[16/9]">
                <Image
                  src={blog.pic}
                  alt={blog.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="text-xl" title={`Rank #${index + 1}`}>{medals[index]}</span>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge className="bg-background/90 text-foreground border-0 gap-1 backdrop-blur-sm">
                    <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                    {blog.likes ?? 0}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-5">
                <h3 className="font-semibold text-foreground text-lg leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                  {blog.title}
                </h3>
                <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                  {blog.description?.replace(/[#*`_~>]/g, '').slice(0, 100)}...
                </p>
                <Link href={`/blogPost/${blog.id}`}>
                  <Button variant="ghost" size="sm" className="gap-1.5 -ml-2 text-primary hover:text-primary hover:bg-primary/10 p-2">
                    Read article <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopBlogsSection;
