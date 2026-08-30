import { ProductService } from './../services/product';
import { MatCardModule } from '@angular/material/card';
import { StockService } from './../services/stock';
import { Component, computed, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';

@Component({
  imports: [
    MatCardModule, 
    MatTableModule
  ],
  selector: 'app-stock',
  styleUrl: './stock.scss',
  templateUrl: './stock.html',
})
export class Stock {
  stockService = inject(StockService)
  productService = inject(ProductService)

  stocks = this.stockService.stocks;

  productMap = computed( () => {
    const map = new Map<string, string>();

    for ( const p of this.productService.products() ) {
      map.set(p.productId, p.productName);
    }

    return map;
  })

  stockViews = computed( () => {
    return this.stockService.stocks().map( s => (
      {
        ...s,
        productName: this.productMap().get(s.productId) ?? "no product name"
      }
    ))
  });

  displayedColumns: string[] = ['serialNumber', 'productName', 'createdDate', 'modifiedDate', 'quantity'];
}
