import Navbar from '@/components/Navbar';
import Newsletter from '@/components/Newsletter';
import Link from 'next/link';
import TopBlogsSection from './TopBlogs';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

const BlogApp = () => {
  return (
    <>
      <Navbar />
      <main>
        {/* ── Hero Section ── */}
        <section className="relative overflow-hidden">
          {/* Background gradient blobs */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 py-24 md:py-32 lg:py-40">
            <div className="max-w-3xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-8">
                <Sparkles className="w-3.5 h-3.5" />
                Tech • Code • Insights
              </div>

              {/* Heading */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.1]">
                Welcome to My{' '}
                <span className="gradient-text">Tech Journey</span>
              </h1>

              {/* Subtitle */}
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                Dive into coding tips, in-depth tutorials, and honest gadget reviews.
                Witness the future of tech unfold — one innovation at a time.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/blog">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 px-6">
                    <BookOpen className="w-4 h-4" />
                    Explore Blogs
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="px-6">
                    About Me
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-center gap-8 mt-16 pt-10 border-t border-border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">50+</div>
                  <div className="text-sm text-muted-foreground mt-1">Articles</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">10K+</div>
                  <div className="text-sm text-muted-foreground mt-1">Readers</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">5+</div>
                  <div className="text-sm text-muted-foreground mt-1">Years Exp</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Top Blogs Section ── */}
        <TopBlogsSection />

        {/* ── Newsletter Section ── */}
        <section className="relative py-20 overflow-hidden">
          {/* Subtle background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/8 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4">
            {/* Heading */}
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                Stay in the loop
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto text-base">
                Get the latest articles and insights delivered straight to your inbox.
                Join{' '}
                <span className="text-primary font-medium">500+ readers</span>{' '}
                who stay ahead of the curve.
              </p>
            </div>

            {/* Newsletter card */}
            <Newsletter />
          </div>
        </section>
      </main>
    </>
  );
};

export default BlogApp;
