import { CategoryBar } from "@/components/feed/CategoryBar";
import { logout } from "@/app/auth/actions";
import { LogOut, Bell } from "lucide-react";
import { Suspense } from "react";
import FeedList from "@/components/feed/FeedList";
import { FeedSkeleton } from "@/components/feed/FeedSkeleton";

export default function Home() {
  return (
    <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-5 flex justify-between items-center border-b border-black/5">
        <h1 className="text-3xl font-bold text-primary font-serif tracking-tight">Glamity</h1>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground">
            <Bell size={20} />
          </button>
          <form action={logout}>
            <button type="submit" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground">
              <LogOut size={20} />
            </button>
          </form>
        </div>
      </header>

      {/* Discovery Hero Section */}
      <section className="px-6 py-8">
        <h2 className="text-4xl font-black font-serif text-foreground leading-[1.1] text-balance">
          Encuentra tu estilo <span className="text-primary italic">ideal</span>
        </h2>
        <p className="text-muted-foreground mt-3 font-medium text-sm max-w-[280px]">
          Inspírate con los mejores trabajos de profesionales en Chile.
        </p>
      </section>

      {/* Categories */}
      <CategoryBar />

      {/* Feed with Suspense */}
      <Suspense fallback={<FeedSkeleton />}>
        <FeedList />
      </Suspense>
    </div>
  );
}

