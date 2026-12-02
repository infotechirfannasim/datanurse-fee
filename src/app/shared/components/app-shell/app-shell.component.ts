import {Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {SidebarStateService} from '../../../core/services/sidebar-state.service';
import {SidebarComponent} from '../sidebar/sidebar.component';
import {TopbarComponent} from '../topbar/topbar.component';

/**
 * Layout of every signed-in page: sidebar, top bar and the page. It is a route
 * (app.routes.ts), so sign-in and public pages never render inside it, whatever the
 * sign-in state is while a navigation is still loading.
 */
@Component({
    selector: 'app-shell',
    standalone: true,
    imports: [RouterOutlet, SidebarComponent, TopbarComponent],
    templateUrl: './app-shell.component.html',
    styleUrl: './app-shell.component.scss',
})
export class AppShellComponent {
    readonly sidebarState = inject(SidebarStateService);
}
