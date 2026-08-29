import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService, AuthUser } from '../auth-service.service';
import { EmployeeSearchService } from '../shared/employee-search.service';

const MOBILE_BREAKPOINT = 767;

@Component({
  selector: 'app-main-layout',
  standalone: false,
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent implements OnInit, OnDestroy {

  @ViewChild('sidebar') private sidebarRef?: ElementRef<HTMLElement>;

  /** User-controlled collapse. Below 1024px the CSS forces icon-only regardless. */
  public sidebarCollapsed = false;
  /** Mobile only: the sidebar becomes an off-canvas drawer. */
  public drawerOpen = false;

  public currentUser: AuthUser | null = null;
  public pageTitle = 'Employees';
  public searchTerm = '';

  private subs = new Subscription();
  private lastFocusedBeforeDrawer: HTMLElement | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private search: EmployeeSearchService
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.authService.currentUser$.subscribe(user => this.currentUser = user)
    );

    // Title comes from route data so the topbar never has to hardcode a label.
    this.subs.add(
      this.router.events
        .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
        .subscribe(() => {
          this.pageTitle = this.resolveTitle();
          this.closeDrawer();
        })
    );
    this.pageTitle = this.resolveTitle();

    this.subs.add(
      this.search.term$.subscribe(term => this.searchTerm = term)
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private resolveTitle(): string {
    let child = this.route.firstChild;
    while (child?.firstChild) {
      child = child.firstChild;
    }
    return child?.snapshot.data?.['title'] ?? 'Employees';
  }

  public toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  public onSearch(term: string): void {
    this.search.setTerm(term);
  }

  public clearSearch(): void {
    this.search.clear();
  }

  public onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // ── Mobile drawer ───────────────────────────────────────────

  public openDrawer(): void {
    this.lastFocusedBeforeDrawer = document.activeElement as HTMLElement;
    this.drawerOpen = true;
    // Wait for the drawer to render before moving focus into it.
    setTimeout(() => this.focusableInDrawer()[0]?.focus());
  }

  public closeDrawer(): void {
    if (!this.drawerOpen) {
      return;
    }
    this.drawerOpen = false;
    this.lastFocusedBeforeDrawer?.focus();
    this.lastFocusedBeforeDrawer = null;
  }

  @HostListener('document:keydown.escape')
  public onEscape(): void {
    this.closeDrawer();
  }

  /** Returning to desktop width must not strand the drawer state. */
  @HostListener('window:resize')
  public onResize(): void {
    if (this.drawerOpen && window.innerWidth > MOBILE_BREAKPOINT) {
      this.drawerOpen = false;
    }
  }

  private focusableInDrawer(): HTMLElement[] {
    const root = this.sidebarRef?.nativeElement;
    if (!root) {
      return [];
    }
    return Array.from(
      root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }

  /**
   * Keeps Tab inside the drawer while it is open. Without this, tabbing walks
   * into the page behind the scrim, which is invisible and unreachable.
   */
  public onDrawerKeydown(event: KeyboardEvent): void {
    if (!this.drawerOpen || event.key !== 'Tab') {
      return;
    }
    const items = this.focusableInDrawer();
    if (items.length === 0) {
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
