import { Injectable, Service, signal } from '@angular/core';
import { StockModel } from '../models/stock.model';

@Injectable({
    providedIn: 'root'
})
export class StockService {
    public stocks = signal<StockModel[]> ([
        {
            serialNumber: "12345",
            productId: "1",
            createdDate: "06/02/2026",
            modifiedDate: "06/05/2026",
            quantity: 10
        },
        {
            serialNumber: "8756455",
            productId: "2",
            createdDate: "06/12/2026",
            modifiedDate: "06/15/2026",
            quantity: 15
        },       
        {
            serialNumber: "1234523",
            productId: "3",
            createdDate: "07/02/2026",
            modifiedDate: "07/05/2026",
            quantity: 20
        },
        {
            serialNumber: "8676756455",
            productId: "4",
            createdDate: "07/12/2026",
            modifiedDate: "07/15/2026",
            quantity: 25
        },     
        {
            serialNumber: "86745",
            productId: "5",
            createdDate: "08/12/2026",
            modifiedDate: "08/15/2026",
            quantity: 30
        }                
    ])

    updateQuantity(productId: string, purchasedQuantity: number) {
        const updatedStocks = this.stocks().map( s => (
            {
                ...s,
                quantity: s.productId === productId ? (s.quantity - purchasedQuantity) : s.quantity
            }
        ))

        this.stocks.set(updatedStocks);
    }
}
