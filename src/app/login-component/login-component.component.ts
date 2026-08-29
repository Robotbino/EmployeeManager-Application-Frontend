import { Component, OnInit } from '@angular/core';
import { AuthenticationRequest, AuthService } from '../auth-service.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-login-component',
  standalone: false,
  templateUrl: './login-component.component.html',
  styleUrl: './login-component.component.scss'
})
export class LoginComponentComponent implements OnInit {

  loginData: AuthenticationRequest = {
    email: '',
    password: ''
  };

  errorMessage = '';
  isLoading = false;
  returnUrl = '/home';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const returnUrlParam = this.route.snapshot.queryParams['returnUrl'];
    this.returnUrl = returnUrlParam ? decodeURIComponent(returnUrlParam) : '/home';
  }

  onLogin(): void {
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.authenticate(this.loginData).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Login failed. Please check your credentials.';
        this.isLoading = false;
      }
    });
  }
}
