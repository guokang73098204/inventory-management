import { Service, Injectable, signal } from '@angular/core';
import { ProductModel } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    products = signal<ProductModel[]>([
        {
            productId: "1",
            productName: "Apple iphone14(128GB)",
            unitPrice: 500
        },
        {
            productId: "2",
            productName: "Apple Pro 15",
            unitPrice: 650
        },
        {
            productId: "3",
            productName: "Apple iphone14(256GB)",
            unitPrice: 600
        },
        {
            productId: "4",
            productName: "Apple mac mini",
            unitPrice: 700
        },
        {
            productId: "5",
            productName: "Apple mac studio",
            unitPrice: 1500
        }                                  
    ]);
}
