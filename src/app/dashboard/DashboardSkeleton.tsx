import { Skeleton } from "@/components/ui/Skeleton";

export function DashboardSkeleton() {
    return (
        <div className="px-6 py-8 space-y-10">
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white rounded-3xl border border-black/5 p-4 text-center shadow-soft space-y-2">
                        <Skeleton className="h-5 w-5 mx-auto rounded-full" />
                        <Skeleton className="h-6 w-12 mx-auto" />
                        <Skeleton className="h-3 w-16 mx-auto" />
                    </div>
                ))}
            </div>

            {/* Menu Skeleton */}
            <div className="space-y-4">
                <Skeleton className="h-6 w-32 ml-1" />
                <div className="grid gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-12 w-12 rounded-2xl" />
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-32" />
                                </div>
                            </div>
                            <Skeleton className="h-5 w-5 rounded-full" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
