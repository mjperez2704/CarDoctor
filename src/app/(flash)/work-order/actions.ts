// src/app/(flash)/work-order/actions.ts
"use server";

import pool from '@/lib/db';
import type { RowDataPacket } from 'mysql2';

// --- Interfaces para los datos ---

export interface CustomerData extends RowDataPacket {
  id: number;
  razon_social: string;
}

export interface VehicleData extends RowDataPacket {
  id: number;
  cliente_id: number;
  descripcion: string; // CONCAT de marca, modelo, etc.
}

export interface ProductData extends RowDataPacket {
  id: number;
  nombre: string;
  sku: string;
  precio_lista: number;
  stock: number;
  es_servicio: boolean;
}

// --- Acciones para obtener datos ---

export async function getCustomers(): Promise<CustomerData[]> {
    let db;
    try {
        db = await pool.getConnection();
        const [rows] = await db.query<CustomerData[]>("SELECT id, razon_social FROM clientes ORDER BY razon_social ASC;");
        return rows;
    } catch (error) {
        console.error("Error fetching customers for flash WO:", error);
        return [];
    } finally {
        if (db) db.release();
    }
}

export async function getVehicles(): Promise<VehicleData[]> {
    let db;
    try {
        db = await pool.getConnection();
        const [rows] = await db.query<VehicleData[]>(`
            SELECT 
                v.id,
                v.cliente_id,
                CONCAT(m.nombre, ' ', mo.nombre, ' ', v.anio, ' (', v.placas, ')') as descripcion
            FROM vehiculos v
            LEFT JOIN marcas m ON v.marca_id = m.id
            LEFT JOIN modelos mo ON v.modelo_id = mo.id
            ORDER BY v.cliente_id, m.nombre;
        `);
        return rows;
    } catch (error) {
        console.error("Error fetching vehicles for flash WO:", error);
        return [];
    } finally {
        if (db) db.release();
    }
}

export async function getProductsAndServices(): Promise<ProductData[]> {
    let db;
    try {
        db = await pool.getConnection();
        const [rows] = await db.query<ProductData[]>(`
            SELECT 
                p.id, 
                p.nombre, 
                p.sku, 
                p.precio_lista, 
                COALESCE(SUM(l.cantidad), 0) as stock,
                p.es_servicio
            FROM productos p
            LEFT JOIN lotes l ON p.id = l.producto_id
            WHERE p.activo = 1
            GROUP BY p.id
            ORDER BY p.es_servicio, p.nombre;
        `);
        return rows;
    } catch (error) {
        console.error("Error fetching products/services for flash WO:", error);
        return [];
    } finally {
        if (db) db.release();
    }
}
