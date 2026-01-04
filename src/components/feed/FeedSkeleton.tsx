import { Skeleton } from "@/components/ui/Skeleton";

export function FeedSkeleton() {
    return (
        <div className="space-y-12 py-8 px-0">
            {[1, 2].map((i) => (
                <div key={i} className="space-y-4">
                    {/* Header Skeleton */}
                    <div className="flex items-center justify-between px-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-3 w-16" />
                            </div>
                        </div>
                        <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                    {/* Image Skeleton */}
                    <Skeleton className="aspect-[4/5] w-full md:rounded-2xl" />
                    {/* Actions Skeleton */}
                    <div className="px-5 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex gap-5">
                                <Skeleton className="h-6 w-6" />
                                <Skeleton className="h-6 w-6" />
                                <Skeleton className="h-6 w-6" />
                            </div>
                            <div className="space-y-1 text-right">
                                <Skeleton className="h-4 w-8 ml-auto" />
                                <Skeleton className="h-3 w-12 ml-auto" />
                            </div>
                        </div>
                        <Skeleton className="h-4 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
