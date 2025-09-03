import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { FoodCardComponent } from './components/food-card/food-card.component';
import { Router, RouterModule } from '@angular/router';
import { LoadingComponent } from './components/loading/loading.component';

@NgModule({
  declarations: [HeaderComponent, FoodCardComponent, LoadingComponent],
  imports: [CommonModule, RouterModule],
  exports: [HeaderComponent, FoodCardComponent, LoadingComponent],
})
export class SharedModule {}
