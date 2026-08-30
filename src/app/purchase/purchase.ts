import { ProductService } from './../services/product';
import { CommonModule } from '@angular/common';
import { PurchaseService } from './../services/purchase';
import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [
    CommonModule,
    MatCardModule,
    RouterLink,
    MatButtonModule    
  ],
  selector: 'app-purchase',
  styleUrl: './purchase.scss',
  templateUrl: './purchase.html',
})
export class Purchase {
  purchaseService = inject(PurchaseService);
  router = inject(Router)
  productService = inject(ProductService)

  purchases = this.purchaseService.purchases;
  products = this.productService.products;

  productMap = computed(() => {
    const map = new Map<string, string>();

    for (const p of this.productService.products()) {
      map.set(p.productId, p.productName);
    }
    return map;
  })

  purchaseViews = computed( () => {
    return this.purchases().map( p => (
      {
        ...p,
        productName: this.productMap().get(p.productId) ?? "no product name"
      }
    ));
  })

  onNewPurchase() {
    this.router.navigate(['/new-purchase'])
  }
}
