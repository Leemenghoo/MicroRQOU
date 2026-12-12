import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PosStoreProvider } from './context/PosStoreContext';
import { PortalPage } from './pages/PortalPage';
import { KitchenDashboardPage } from './pages/kitchen/KitchenDashboardPage';
import { OwnerLayout } from './pages/owner/OwnerLayout';
import { OwnerOverviewPage } from './pages/owner/OwnerOverviewPage';
import { OwnerMenuPage } from './pages/owner/OwnerMenuPage';
import { OwnerCategoriesPage } from './pages/owner/OwnerCategoriesPage';
import { OwnerTablesPage } from './pages/owner/OwnerTablesPage';
import { OwnerStaffPage } from './pages/owner/OwnerStaffPage';
import { OwnerOrderHistoryPage } from './pages/owner/OwnerOrderHistoryPage';
import { OwnerReportsPage } from './pages/owner/OwnerReportsPage';
import { OwnerSettingsPage } from './pages/owner/OwnerSettingsPage';
import { CustomerMenuPage } from './pages/customer/CustomerMenuPage';
import { CashierLayout } from './pages/cashier/CashierLayout';
import { CashierOverviewPage } from './pages/cashier/CashierOverviewPage';
import { CashierIncomingPage } from './pages/cashier/CashierIncomingPage';
import { CashierTablesPage } from './pages/cashier/CashierTablesPage';
import { CashierReadyPage } from './pages/cashier/CashierReadyPage';
import { CashierBillsPage } from './pages/cashier/CashierBillsPage';
import { CashierReceiptsPage } from './pages/cashier/CashierReceiptsPage';
import { CashierOrderHistoryPage } from './pages/cashier/CashierOrderHistoryPage';

export const App: React.FC = () => {
  return (
    <PosStoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PortalPage />} />

          <Route path="/owner" element={<OwnerLayout />}>
            <Route index element={<OwnerOverviewPage />} />
            <Route path="menu" element={<OwnerMenuPage />} />
            <Route path="categories" element={<OwnerCategoriesPage />} />
            <Route path="tables" element={<OwnerTablesPage />} />
            <Route path="staff" element={<OwnerStaffPage />} />
            <Route path="orders" element={<OwnerOrderHistoryPage />} />
            <Route path="reports" element={<OwnerReportsPage />} />
            <Route path="settings" element={<OwnerSettingsPage />} />
          </Route>

          <Route path="/cashier" element={<CashierLayout />}>
            <Route index element={<CashierOverviewPage />} />
            <Route path="incoming" element={<CashierIncomingPage />} />
            <Route path="tables" element={<CashierTablesPage />} />
            <Route path="ready" element={<CashierReadyPage />} />
            <Route path="bills" element={<CashierBillsPage />} />
            <Route path="receipts" element={<CashierReceiptsPage />} />
            <Route path="orders" element={<CashierOrderHistoryPage />} />
          </Route>

          <Route path="/kitchen" element={<KitchenDashboardPage />} />
          <Route path="/menu/:tableId" element={<CustomerMenuPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PosStoreProvider>
  );
};

export default App;
