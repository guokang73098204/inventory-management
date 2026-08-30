import { Router } from '@angular/router';
import { PurchaseModel } from './../models/purchase.model';
import { CommonModule } from '@angular/common';
import { ProductService } from './../services/product';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { PurchaseService } from '../services/purchase';
import { StockService } from '../services/stock';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatDatepickerModule,
    MatSelectModule,   
    MatCardModule,
    MatButtonModule
  ],
  selector: 'app-new-purchase',
  styleUrl: './new-purchase.scss',
  templateUrl: './new-purchase.html',
})
export class NewPurchase {
  fb = inject(FormBuilder)
  form = this.fb.nonNullable.group({
    invoiceNo: ['', Validators.required],
    supplier: ['', Validators.required],
    purchaseDate: ['', Validators.required],
    productId: ['', Validators.required],    
    quantity: [0, Validators.required],   
    totalAmount: [0, Validators.required]        
  })

  productService = inject(ProductService)
  purchaseService = inject(PurchaseService)
  stockService = inject(StockService)
  router = inject(Router)
  snackBar = inject(MatSnackBar)
  
  products = this.productService.products;

  productPriceMap = computed( () => {
    const map = new Map<string, number>();

    for (const p of this.productService.products()) {
      map.set(p.productId, p.unitPrice)
    }

    return map;
  })

  stockQuantityMap = computed( () => {
    const map = new Map<string, number>();

    for (const s of this.stockService.stocks()) {
      map.set(s.productId, s.quantity)
    }

    return map;
  })

  quantityLeft = signal<number>(0);

  constructor() {
    this.form.controls.productId.valueChanges
    .subscribe(() => this.productChange());

    this.form.controls.quantity.valueChanges
    .subscribe(() => this.commonChange());
  }

  productChange() {
    this.form.patchValue({ quantity: 0})
    this.commonChange();
  }

  commonChange() {

    this.recalculateQuntityLeft();
    this.recalculateTotal();

  }

  recalculateQuntityLeft() {
    let { productId, quantity } = this.form.getRawValue();
    const stockQuantity = this.stockQuantityMap().get(productId) ?? 0;

    if (quantity < 0) {
      quantity = 0;
      this.form.patchValue({ quantity: quantity})
    } else if (quantity > stockQuantity) {
      quantity = stockQuantity
      this.form.patchValue({ quantity: quantity})
      this.snackBar.open(`Only ${stockQuantity} units availabe in stock`, 'Close', { duration: 3000});
    }
  
    this.quantityLeft.set(stockQuantity - quantity)
  }

  recalculateTotal() {
    const { productId, quantity } = this.form.getRawValue();
    const unitPrice = this.productPriceMap().get(productId) ?? 0;
    this.form.patchValue({ totalAmount: unitPrice * quantity})
  }

  goToList() {

  }

  addPurchase() {
    const formValues = this.form.getRawValue();
    this.purchaseService.addPurchase(formValues);

    this.stockService.updateQuantity(formValues.productId, formValues.quantity)
    this.router.navigate(['/purchase'])
  }

  onNewPurchase() {

  }
}
