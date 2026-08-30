import { PurchaseModel } from '../models/purchase.model';
import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class PurchaseService {
    // public purchases = signal<PurchaseModel[]> ([
    //     {
    //         invoiceNo: "1234",
    //         supplier: "abcd company",
    //         productId: "10",
    //         purchaseDate: "07/02/2026",
    //         quantity: 10,
    //         totalAmount: 12500
    //     },
    //     {
    //         invoiceNo: "1234",
    //         supplier: "qwert company",     
    //         productId: "2",
    //         purchaseDate: "08/02/2026",
    //         quantity: 20,
    //         totalAmount: 17500
    //     },        
    // ])

    public purchases = signal<PurchaseModel[]> ([])    

    addPurchase(purchase: PurchaseModel) {
        this.purchases.update(p => [...p, purchase]);
    }
}
