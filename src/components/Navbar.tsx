"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ModeToggle } from './Theme-btn';
import { UseAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { Menu, PenLine, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = UseAuthStore((state) => state);
  const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  const ADMIN_ID = process.env.NEXT_PUBLIC_ADMIN_ID;

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blogs" },
    { href: "/contact", label: "Contact" },
  ];

  const isAdmin = user?.email === ADMIN_EMAIL && user?.uid === ADMIN_ID;

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            Roman<span className="text-primary">&apos;s Blog</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative px-4 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === href
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              {label}
              {pathname === href && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/create-blog"
              className={cn(
                "relative px-4 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === "/create-blog"
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              Create Blog
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2">
          {isAdmin && (
            <Link href="/create-blog">
              <Button size="sm" variant="outline" className="gap-1.5">
                <PenLine className="w-3.5 h-3.5" />
                Write
              </Button>
            </Link>
          )}
          {user ? (
            <Button size="sm" variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
              Logout
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
          <ModeToggle />
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <ModeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader className="text-left pb-4 border-b border-border">
                <SheetTitle className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  Roman&apos;s Blog
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 mt-4">
                {navLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                      pathname === href
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    {label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/create-blog"
                    className={cn(
                      "px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                      pathname === "/create-blog"
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    Create Blog
                  </Link>
                )}
                <div className="border-t border-border mt-4 pt-4 flex flex-col gap-2">
                  {user ? (
                    <Button variant="outline" onClick={handleLogout} className="w-full">
                      Logout
                    </Button>
                  ) : (
                    <>
                      <Link href="/login" className="w-full">
                        <Button variant="outline" className="w-full">Login</Button>
                      </Link>
                      <Link href="/signup" className="w-full">
                        <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Sign Up</Button>
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
};

export default Navbar;
