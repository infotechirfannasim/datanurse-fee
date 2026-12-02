import {Component, inject, OnInit} from '@angular/core';
import {NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {NgxLoadingBar} from '@ngx-loading-bar/core';
import {filter} from 'rxjs/operators';
import {NavService} from './core/services/nav.service';
import {SidebarStateService} from './core/services/sidebar-state.service';
import {ToastComponent} from './shared/components/toast/toast.component';

/** Root: the page for the current route (signed-in pages bring their own layout, see AppShellComponent). */
@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, ToastComponent, NgxLoadingBar],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
    private readonly router = inject(Router);
    private readonly navService = inject(NavService);
    private readonly sidebarState = inject(SidebarStateService);

    ngOnInit(): void {
        this.navService.setPage(this.router.url);
        this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => {
            this.navService.setPage(e.urlAfterRedirects);
            if (this.sidebarState.isMobile) this.sidebarState.close();
        });
    }
}
