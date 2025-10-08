// src/components/service-form-modal.tsx
"use client";

import React, { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useToast } from "@/hooks/use-toast";
import { saveService, type Service } from "@/app/(protected)/catalogs/services/actions";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Loader2 } from "lucide-react";

function SubmitButton({ isEditing }: { isEditing: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Guardar Cambios" : "Guardar Servicio"}
        </Button>
    );
}

type ServiceFormModalProps = {
    isOpen: boolean;
    onCloseAction: () => void;
    service?: Service | null;
};

export function ServiceFormModal({ isOpen, onCloseAction, service }: ServiceFormModalProps) {
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);
    const [state, formAction] = useActionState(saveService, undefined);
    const isEditing = !!service;

    useEffect(() => {
        if (state?.message) {
            toast({
                title: state.success ? "Éxito" : "Error",
                description: state.message,
                variant: state.success ? "default" : "destructive",
            });
            if (state.success) onCloseAction();
        }
    }, [state, toast, onCloseAction]);

    useEffect(() => {
        if (!isOpen) formRef.current?.reset();
    }, [isOpen]);

    return (
        <Dialog open={isOpen} onOpenChange={onCloseAction}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Editar Servicio' : 'Agregar Nuevo Servicio'}</DialogTitle>
                </DialogHeader>
                <form ref={formRef} action={formAction} className="space-y-4 py-2">
                    {isEditing && <input type="hidden" name="id" value={service.id} />}
                    <div className="space-y-2">
                        <Label htmlFor="sku">SKU</Label>
                        <Input id="sku" name="sku" placeholder="Ej. SERV-001" required defaultValue={service?.sku ?? ''} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nombre">Nombre / Descripción</Label>
                        <Input id="nombre" name="nombre" placeholder="Ej. Afinación Mayor" required defaultValue={service?.nombre ?? ''} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="precio_lista">Precio</Label>
                            <Input id="precio_lista" name="precio_lista" type="number" step="0.01" required defaultValue={service?.precio_lista ?? ''} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="tiempo_entrega_dias">Tiempo (Horas)</Label>
                            <Input id="tiempo_entrega_dias" name="tiempo_entrega_dias" type="number" step="0.5" required defaultValue={service?.tiempo_entrega_dias ?? 1} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="categoria_id">Categoría</Label>
                        <Select name="categoria_id" required defaultValue={String(service?.categoria_id ?? '4')}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione una categoría" />
                            </SelectTrigger>
                            <SelectContent>
                                {/* TODO: Cargar categorías dinámicamente */}
                                <SelectItem value="4">Servicios</SelectItem>
                                <SelectItem value="1">Filtros</SelectItem>
                                <SelectItem value="2">Lubricantes</SelectItem>
                                <SelectItem value="3">Frenos</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter className="pt-4 border-t">
                        <Button type="button" variant="ghost" onClick={onCloseAction}>Cancelar</Button>
                        <SubmitButton isEditing={isEditing} />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
