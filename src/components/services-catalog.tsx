// src/components/services-catalog.tsx
"use client";

import * as React from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MoreHorizontal, PlusCircle, File, ListFilter, Edit, Trash2 } from "lucide-react";
import type { Service } from "@/app/(protected)/catalogs/services/actions";
import { ServiceFormModal } from "./service-form-modal";
import { useToast } from "@/hooks/use-toast";
import { deleteService } from "@/app/(protected)/catalogs/services/actions";

export function ServicesCatalog({ initialServices }: { initialServices: Service[] }) {
    const [services, setServices] = React.useState(initialServices);
    const [selectedService, setSelectedService] = React.useState<Service | null>(null);
    const [isFormModalOpen, setFormModalOpen] = React.useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const { toast } = useToast();

    React.useEffect(() => {
        setServices(initialServices);
    }, [initialServices]);

    const handleOpenFormModal = (service: Service | null) => {
        setSelectedService(service);
        setFormModalOpen(true);
    };

    const handleOpenDeleteDialog = (service: Service) => {
        setSelectedService(service);
        setDeleteDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!selectedService) return;
        const result = await deleteService(selectedService.id);
        toast({
            title: result.success ? "Éxito" : "Error",
            description: result.message,
            variant: result.success ? "default" : "destructive",
        });
        setDeleteDialogOpen(false);
        setSelectedService(null);
        // Note: Revalidation should happen via revalidatePath in the server action
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" className="h-7 gap-1">
                            <ListFilter className="h-3.5 w-3.5" />
                            <span>Filtrar</span>
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 gap-1">
                            <File className="h-3.5 w-3.5" />
                            <span>Exportar</span>
                        </Button>
                        <Button size="sm" className="h-7 gap-1" onClick={() => handleOpenFormModal(null)}>
                            <PlusCircle className="h-3.5 w-3.5" />
                            <span>Agregar Servicio</span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>SKU</TableHead>
                                <TableHead>Descripción</TableHead>
                                <TableHead>Precio</TableHead>
                                <TableHead>Tiempo (Horas)</TableHead>
                                <TableHead>
                                    <span className="sr-only">Acciones</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {services.map((service) => (
                                <TableRow key={service.id}>
                                    <TableCell className="font-medium">{service.sku}</TableCell>
                                    <TableCell>{service.nombre}</TableCell>
                                    <TableCell>${Number(service.precio_lista).toFixed(2)}</TableCell>
                                    <TableCell>{service.tiempo_entrega_dias}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleOpenFormModal(service)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() => handleOpenDeleteDialog(service)}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Eliminar
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <ServiceFormModal
                isOpen={isFormModalOpen}
                onCloseAction={() => setFormModalOpen(false)}
                service={selectedService}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro que deseas eliminar el servicio?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción marcará el servicio "{selectedService?.nombre}" como inactivo. No se eliminará permanentemente.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
