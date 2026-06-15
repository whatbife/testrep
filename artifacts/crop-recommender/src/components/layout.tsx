import { Link, useLocation } from "wouter";
import { Trees, History, Map as MapIcon, Library, Home, ChevronRight, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { name: "Início", href: "/", icon: Home },
  { name: "Recomendar", href: "/recomendar", icon: Trees },
  { name: "Recomendações", href: "/recomendacoes", icon: History },
  { name: "Parcelas", href: "/parcelas", icon: MapIcon },
  { name: "Catálogo", href: "/catalogo", icon: Library },
];

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/" && location !== "/") return false;
    if (href !== "/" && location.startsWith(href)) return true;
    return location === href;
  };

  const NavLinks = () => (
    <div className="space-y-1 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-md transition-colors cursor-pointer group relative",
                active 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Icon className={cn("w-5 h-5", active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-sidebar-accent-foreground")} />
              <span className="font-medium text-sm">{item.name}</span>
              {active && (
                <ChevronRight className="w-4 h-4 ml-auto opacity-70" />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-30">
        <div className="flex items-center gap-2 text-primary">
          <Trees className="w-6 h-6" />
          <span className="font-serif font-bold text-lg">CulturasPT</span>
        </div>
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0 bg-sidebar border-r-0">
            <div className="p-6">
              <div className="flex items-center gap-3 text-primary mb-6">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Trees className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-xl leading-tight">Recomendador</h2>
                  <p className="text-xs text-muted-foreground">de Culturas</p>
                </div>
              </div>
              <Separator className="bg-sidebar-border" />
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col bg-sidebar border-r border-sidebar-border sticky top-0 h-screen">
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 text-primary mb-8 mt-2">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
              <Trees className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-2xl leading-tight text-sidebar-foreground">Recomendador</h2>
              <p className="text-sm font-medium text-primary">de Culturas</p>
            </div>
          </div>
          
          <Separator className="bg-sidebar-border mb-4" />
          
          <div className="flex-1">
            <h3 className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2 px-4">Navegação</h3>
            <NavLinks />
          </div>
          
          <div className="mt-auto pt-6">
            <div className="bg-sidebar-accent/50 p-4 rounded-xl border border-sidebar-border">
              <p className="text-sm font-medium text-sidebar-foreground mb-1">Apoio Técnico</p>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                Desenvolvido para apoiar a decisão agrícola em Portugal.
              </p>
              <Button variant="outline" size="sm" className="w-full bg-background/50 border-sidebar-border shadow-sm text-xs h-8">
                Consultar Manual
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-full overflow-hidden flex flex-col min-h-[calc(100vh-65px)] md:min-h-screen">
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
