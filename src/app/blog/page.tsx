import type { Metadata } from 'next';
import BlogContent from '@/components/pages-content/Blog-Content';

export const metadata: Metadata = {
  title: "All Articles",
  description:
    "Browse all tech articles — tutorials, coding tips, web development guides, and more from Roman's Blog.",
};

const Blog = () => {
  return (
    <>
      <BlogContent />
    </>
  );
};

export default Blog;
