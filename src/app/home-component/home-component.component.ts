import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Employee } from '../employee';
import { EmployeeService } from '../employee.service';
import { ToastService } from '../shared/toast.service';
import { EmployeeSearchService } from '../shared/employee-search.service';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-home-component',
  standalone: false,
  templateUrl: './home-component.component.html',
  styleUrl: './home-component.component.scss'
})
export class HomeComponentComponent implements OnInit, OnDestroy {

  /**
   * The full server list, and the view derived from it.
   *
   * These are deliberately separate. Filtering used to overwrite the single
   * employee array in place, so a search that matched nothing was
   * indistinguishable from an empty database — and the code "recovered" by
   * silently refetching everything.
   */
  public allEmployees: Employee[] = [];
  public filteredEmployees: Employee[] = [];

  public loadState: LoadState = 'loading';
  public errorMessage = '';
  public searchTerm = '';

  public editEmployee?: Employee;
  public deleteEmployee?: Employee;
  public activeModal: 'add' | 'edit' | 'delete' | null = null;
  public isSubmitting = false;

  /** Set for one beat after the first successful load, to stagger the entrance. */
  public staggerIn = false;
  private hasLoadedOnce = false;

  /** Placeholder rows shown while loading; count only, widths come from CSS. */
  public readonly skeletonRows = [0, 1, 2, 3, 4];

  public copiedCodeId: number | null = null;
  private copyTimer?: ReturnType<typeof setTimeout>;

  private subs = new Subscription();

  constructor(
    private employeeService: EmployeeService,
    private toasts: ToastService,
    private search: EmployeeSearchService
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.search.term$.subscribe(term => {
        this.searchTerm = term;
        this.applyFilter();
      })
    );
    this.getEmployees();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    clearTimeout(this.copyTimer);
    // The term is global chrome; leaving it set would silently filter on return.
    this.search.clear();
  }

  // ── Data ────────────────────────────────────────────────────

  public getEmployees(): void {
    this.loadState = 'loading';
    this.employeeService.getEmployees().subscribe({
      next: (response: Employee[]) => {
        this.allEmployees = response ?? [];
        this.applyFilter();
        this.loadState = 'ready';

        if (!this.hasLoadedOnce) {
          this.hasLoadedOnce = true;
          this.staggerIn = true;
          setTimeout(() => this.staggerIn = false, 900);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.loadState = 'error';
        this.errorMessage = this.describe(error);
      }
    });
  }

  private applyFilter(): void {
    const key = this.searchTerm.trim().toLowerCase();
    if (!key) {
      this.filteredEmployees = this.allEmployees;
      return;
    }
    this.filteredEmployees = this.allEmployees.filter(employee =>
      [employee.name, employee.email, employee.phone, employee.jobTitle]
        .some(field => field?.toLowerCase().includes(key))
    );
  }

  public clearSearch(): void {
    this.search.clear();
  }

  /**
   * Server errors arrive in several shapes; a raw HttpErrorResponse.message is
   * a URL and a status code, which tells the user nothing useful.
   */
  private describe(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Could not reach the server. Check that the API is running.';
    }
    return error.error?.message || error.statusText || 'Something went wrong.';
  }

  // ── Mutations ───────────────────────────────────────────────

  public onAddEmployee(addForm: NgForm): void {
    this.isSubmitting = true;
    this.employeeService.addEmployees(addForm.value).subscribe({
      next: (response: Employee) => {
        this.isSubmitting = false;
        this.getEmployees();
        this.closeModal();
        addForm.reset();
        this.toasts.success(`${response?.name || 'Employee'} was added.`);
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.toasts.error(`Could not add employee. ${this.describe(error)}`);
      }
    });
  }

  public onUpdateEmloyee(employee: Employee): void {
    this.isSubmitting = true;
    this.employeeService.updateEmployees(employee).subscribe({
      next: (response: Employee) => {
        this.isSubmitting = false;
        this.getEmployees();
        this.closeModal();
        this.toasts.success(`${response?.name || 'Employee'} was updated.`);
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.toasts.error(`Could not update employee. ${this.describe(error)}`);
      }
    });
  }

  public onDeleteEmloyee(employeeId: number): void {
    const name = this.deleteEmployee?.name;
    this.isSubmitting = true;
    this.employeeService.deleteEmployees(employeeId).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.getEmployees();
        this.closeModal();
        this.toasts.success(`${name || 'Employee'} was deleted.`);
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.toasts.error(`Could not delete employee. ${this.describe(error)}`);
      }
    });
  }

  // ── Employee code ───────────────────────────────────────────

  /** The code is a 36-char UUID; only the leading segment is legible in a row. */
  public shortCode(code?: string): string {
    return code ? code.slice(0, 8) : '—';
  }

  public copyCode(employee: Employee): void {
    if (!employee.employeeCode) {
      return;
    }
    navigator.clipboard?.writeText(employee.employeeCode).then(
      () => {
        this.copiedCodeId = employee.id;
        clearTimeout(this.copyTimer);
        this.copyTimer = setTimeout(() => this.copiedCodeId = null, 1600);
        this.toasts.success('Employee code copied.');
      },
      () => this.toasts.error('Could not copy to clipboard.')
    );
  }

  // ── Modals ──────────────────────────────────────────────────

  public openModal(employee: Employee | null, mode: 'add' | 'edit' | 'delete'): void {
    if (mode === 'edit') {
      this.editEmployee = employee!;
    }
    if (mode === 'delete') {
      this.deleteEmployee = employee!;
    }
    this.activeModal = mode;
  }

  public closeModal(): void {
    this.activeModal = null;
  }

  /** Escape closes the open dialog — previously only the overlay click did. */
  @HostListener('document:keydown.escape')
  public onEscape(): void {
    if (this.activeModal && !this.isSubmitting) {
      this.closeModal();
    }
  }

  public trackById(_index: number, employee: Employee): number {
    return employee.id;
  }
}
