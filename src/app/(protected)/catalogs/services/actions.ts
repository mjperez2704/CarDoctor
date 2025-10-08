// src/app/(protected)/catalogs/services/actions.ts
"use server";

import pool from '@/lib/db';
import type { RowDataPacket } from 'mysql2';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

export interface Service extends RowDataPacket {
    id: number;
    sku: string;
    nombre: string;
    descripcion: string | null;
    precio_lista: number;
    tiempo_entrega_dias: number; // Usaremos este campo para el tiempo del servicio en horas
    categoria_id: number;
}

// Acción para OBTENER todos los servicios
export async function getServices(): Promise<Service[]> {
    let db;
    try {
        db = await pool.getConnection();
        const [rows] = await db.query<Service[]>(`
            SELECT id, sku, nombre, descripcion, precio_lista, tiempo_entrega_dias, categoria_id
            FROM productos
            WHERE es_servicio = 1 AND activo = 1
            ORDER BY nombre ASC;
        `);
        return rows;
    } catch (error) {
        console.error("Error fetching services:", error);
        return [];
    } finally {
        if (db) db.release();
    }
}

// Esquema de validación para el formulario de servicio
const serviceSchema = z.object({
    id: z.string().optional(),
    sku: z.string().min(1, "El SKU es requerido."),
    nombre: z.string().min(1, "El nombre/descripción es requerido."),
    precio_lista: z.coerce.number().min(0, "El precio no puede ser negativo."),
    tiempo_entrega_dias: z.coerce.number().min(0, "El tiempo debe ser un número positivo."),
    categoria_id: z.coerce.number().int().min(1, "La categoría es requerida."),
});

// Acción unificada para CREAR y ACTUALIZAR un servicio
export async function saveService(prevState: any, formData: FormData) {
    const validatedFields = serviceSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return { success: false, message: "Datos del formulario inválidos.", errors: validatedFields.error.flatten().fieldErrors };
    }

    const { id, sku, nombre, precio_lista, tiempo_entrega_dias, categoria_id } = validatedFields.data;
    let db;
    try {
        db = await pool.getConnection();
        if (id) {
            // Lógica de ACTUALIZACIÓN
            await db.query(
                `UPDATE productos SET sku = ?, nombre = ?, precio_lista = ?, tiempo_entrega_dias = ?, categoria_id = ? WHERE id = ?`,
                [sku, nombre, precio_lista, tiempo_entrega_dias, categoria_id, id]
            );
        } else {
            // Lógica de CREACIÓN
            await db.query(
                `INSERT INTO productos (sku, nombre, precio_lista, tiempo_entrega_dias, categoria_id, es_servicio, activo, unidad, es_inventariable) VALUES (?, ?, ?, ?, ?, 1, 1, 'SRV', 0)`,
                [sku, nombre, precio_lista, tiempo_entrega_dias, categoria_id]
            );
        }
        revalidatePath('/catalogs/services');
        return { success: true, message: `Servicio ${id ? 'actualizado' : 'creado'} exitosamente.` };
    } catch (error: any) {
        console.error('Error saving service:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return { success: false, message: 'Ya existe un producto o servicio con ese SKU.' };
        }
        return { success: false, message: 'Error al guardar el servicio.' };
    } finally {
        if (db) db.release();
    }
}

// Acción para ELIMINAR LÓGICAMENTE un servicio
export async function deleteService(serviceId: number) {
    if (!serviceId) {
        return { success: false, message: "ID de servicio no válido." };
    }
    let db;
    try {
        db = await pool.getConnection();
        // En lugar de borrar, lo marcamos como inactivo
        await db.query('UPDATE productos SET activo = 0 WHERE id = ?', [serviceId]);
        revalidatePath('/catalogs/services');
        return { success: true, message: 'Servicio eliminado exitosamente.' };
    } catch (error: any) {
        console.error('Error deleting service:', error);
        return { success: false, message: 'Error al eliminar el servicio.' };
    } finally {
        if (db) db.release();
    }
}
