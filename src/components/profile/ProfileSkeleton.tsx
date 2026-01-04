import { Skeleton } from "@/components/ui/Skeleton";

export function ProfileSkeleton() {
    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            {/* Header Skeleton */}
            <div className="relative h-60 w-full bg-neutral-200 animate-pulse">
                <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
                    <Skeleton className="h-24 w-24 rounded-3xl border-4 border-white shadow-lg shrink-0" />
                    <div className="pb-1 space-y-2">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                </div>
            </div>

            <div className="px-6 py-8 space-y-10">
                {/* Intro Skeleton */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-8 w-32" />
                        <div className="flex gap-2">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <Skeleton className="h-10 w-10 rounded-full" />
                        </div>
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-10 w-full rounded-2xl" />
                </div>

                {/* Services Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="h-8 w-48" />
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-24 bg-white rounded-3xl border border-black/5 animate-pulse" />
                    ))}
                </div>
            </div>
        </div>
    );
}
