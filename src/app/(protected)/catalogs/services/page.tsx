// src/app/(protected)/catalogs/services/page.tsx
import { PageHeader } from "@/components/page-header";
import { ServicesCatalog } from "@/components/services-catalog";
import { getServices } from "./actions";

export default async function ServicesPage() {
    const services = await getServices();

    return (
        <>
            <PageHeader
                title="Catálogo de Servicios"
                description="Administra los servicios ofrecidos, sus precios y duraciones."
            />
            <ServicesCatalog initialServices={services} />
        </>
    );
}
