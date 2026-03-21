import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const BlogCardSkeleton = () => {
  return (
    <Card className="overflow-hidden border-border/60 flex flex-col">
      {/* Image area */}
      <Skeleton className="w-full aspect-[16/9] rounded-none" />

      <CardContent className="p-5 flex flex-col flex-1 gap-3">
        {/* Date line */}
        <Skeleton className="h-3 w-32" />

        {/* Title */}
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />

        {/* Description lines */}
        <div className="flex flex-col gap-2 flex-1 mt-1">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-3/4" />
        </div>

        {/* Tags row */}
        <div className="flex gap-2 mt-2">
          <Skeleton className="h-5 w-14 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex items-center gap-4">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-10" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
};

export default BlogCardSkeleton;
