import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NbLayoutModule, NbSidebarModule, NbMenuModule, NbActionsModule, NbIconModule } from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    NbLayoutModule, 
    NbSidebarModule, 
    NbMenuModule, 
    NbActionsModule, 
    NbIconModule,
    NbEvaIconsModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  public readonly title = 'Task Manager';
  public readonly menuItems = [
    {
      title: 'Tasks',
      icon: 'checkmark-circle-2-outline',
      link: '/tasks',
      children: [
        {
          title: 'All Tasks',
          link: '/tasks',
        },
        {
          title: 'New Task',
          link: '/tasks/new',
        },
      ],
    },
    {
      title: 'Users',
      icon: 'people-outline',
      link: '/users',
      children: [
        {
          title: 'All Users',
          link: '/users',
        },
        {
          title: 'New User',
          link: '/users/new',
        },
      ],
    },
  ];

  public toggleSidebar(): void {
  }
}
