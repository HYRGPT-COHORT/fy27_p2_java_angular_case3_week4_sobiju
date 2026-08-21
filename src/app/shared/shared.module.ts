import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { ToastComponent } from './components/toast/toast.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { IssueCardComponent } from './components/issue-card/issue-card.component';
import { KanbanColumnComponent } from './components/kanban-column/kanban-column.component';

@NgModule({
  declarations: [
    ToastComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    IssueCardComponent,
    KanbanColumnComponent
  ],
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ToastComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    IssueCardComponent,
    KanbanColumnComponent
  ]
})
export class SharedModule {}
