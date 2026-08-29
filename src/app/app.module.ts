import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  // shell
  PanelLeft, LayoutDashboard, Menu, ChevronDown, LogOut,
  // actions
  Plus, Pencil, Trash2, X, Check, RefreshCw,
  // states
  Inbox, SearchX, TriangleAlert,
  // toasts
  CircleCheck, CircleAlert, Info,
  // theme
  Sun, Moon, Monitor,
} from 'lucide-angular';
import { EmployeeService } from './employee.service';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponentComponent } from './home-component/home-component.component';
import { RegisterComponentComponent } from './register-component/register-component.component';
import { LoginComponentComponent } from './login-component/login-component.component';
import { MainLayoutComponent } from './main-layout/main-layout.component';
import { AuthService } from './auth-service.service';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './auth.interceptor';

// Standalone UI primitives
import { AvatarComponent } from './shared/avatar.component';
import { ToastHostComponent } from './shared/toast-host.component';
import { EmptyStateComponent } from './shared/empty-state.component';
import { UserMenuComponent } from './shared/user-menu.component';
import { ThemeToggleComponent } from './shared/theme-toggle.component';


@NgModule({
  declarations: [
    AppComponent,
    HomeComponentComponent,
    RegisterComponentComponent,
    LoginComponentComponent,
    MainLayoutComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    CommonModule,
    AppRoutingModule,
    // Icons are registered once here; a name that is not picked renders blank
    // rather than erroring, so keep this list in sync with the templates.
    LucideAngularModule.pick({
      PanelLeft, LayoutDashboard, Menu, ChevronDown, LogOut,
      Plus, Pencil, Trash2, X, Check, RefreshCw,
      Inbox, SearchX, TriangleAlert,
      CircleCheck, CircleAlert, Info,
      Sun, Moon, Monitor,
    }),
    AvatarComponent,
    ToastHostComponent,
    EmptyStateComponent,
    UserMenuComponent,
    ThemeToggleComponent,
  ],
  providers: [EmployeeService, AuthService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }],
  bootstrap: [AppComponent]
})
export class AppModule { }
