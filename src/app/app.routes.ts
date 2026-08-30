import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { Sale } from './sale/sale';
import { Purchase } from './purchase/purchase';
import { Stock } from './stock/stock';
import { NewPurchase } from './new-purchase/new-purchase';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'dashboard',
        component: Dashboard
    },
    {
        path: 'sale',
        component: Sale
    },
    {
        path: 'purchase',
        component: Purchase
    },
    {
        path: 'new-purchase',
        component: NewPurchase
    },    
    {
        path: 'stock',
        component: Stock
    },            
];
