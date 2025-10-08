// src/app/(flash)/work-order/page.tsx

import { getCustomers, getVehicles, getProductsAndServices } from "./actions";
import { FlashWorkOrderInterface } from "@/components/flash-work-order";

export default async function FlashWorkOrderPage() {
    const customers = await getCustomers();
    const vehicles = await getVehicles();
    const products = await getProductsAndServices();

    return (
        <FlashWorkOrderInterface 
            customers={customers}
            vehicles={vehicles}
            products={products}
        />
    );
}
