import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogIn, MessageSquare, Plus, Search } from "lucide-react";
import { LetterAvatar } from "@/components/LetterAvatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export function MobileNavContent({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { user } = useAuth();
  return <div className={showMobileNavigation(pathname, !!user) ? "mobile-nav-content" : undefined}>{children}</div>;
}
import { unreadMessageCount } from "@/lib/messages.functions";
import { isSearchPage, showMobileNavigation } from "@/lib/mobile-navigation";

export function MobileNavigation() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { user, profile } = useAuth();
  const unreadFn = useServerFn(unreadMessageCount);
  const { data: unread = 0 } = useQuery({
    queryKey: ["unread-messages"],
    queryFn: () => unreadFn(),
    enabled: !!user && showMobileNavigation(pathname, !!user),
  });
  if (!showMobileNavigation(pathname, !!user)) return null;

  const itemClass = "h-12 min-w-0 flex-col gap-1 px-1 text-[11px] font-bold [&_svg]:size-5";
  const activeClass = (active: boolean) => active ? "bg-accent text-foreground" : "text-muted-foreground";
  const ownProfile = user && pathname === `/profile/${user.id}`;

  return (
    <nav aria-label="Mobile navigation" className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background md:hidden">
      <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center gap-2 px-3">
        <Button asChild variant="ghost" className={`${itemClass} ${activeClass(isSearchPage(pathname))}`}>
          <Link to="/feed" aria-current={isSearchPage(pathname) ? "page" : undefined}><Search />Search</Link>
        </Button>
        <Button asChild className={itemClass}>
          <Link to="/listings/new" aria-current={pathname === "/listings/new" ? "page" : undefined}><Plus />Post</Link>
        </Button>
        <Button asChild variant="ghost" className={`${itemClass} ${activeClass(pathname === "/messages")}`}>
          <Link to="/messages" aria-current={pathname === "/messages" ? "page" : undefined}>
            <span className="relative"><MessageSquare />
              {user && unread > 0 && <span aria-label={`${unread} unread messages`} className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{unread > 99 ? "99+" : unread}</span>}
            </span>
            Messages
          </Link>
        </Button>
        <Button asChild variant="ghost" className={`${itemClass} ${activeClass(!!ownProfile || pathname === "/profile/edit")}`}>
          {user ? (
            <Link {...(profile?.onboarded ? { to: "/profile/$id" as const, params: { id: user.id } } : { to: "/onboarding" as const })} aria-current={ownProfile ? "page" : undefined}><LetterAvatar src={profile?.avatar_url} name={profile?.first_name} className="rounded-full" />Profile</Link>
          ) : (
            <Link to="/login"><LogIn />Log in</Link>
          )}
        </Button>
      </div>
    </nav>
  );
}