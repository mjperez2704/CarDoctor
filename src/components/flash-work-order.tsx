// src/components/flash-work-order.tsx
"use client";

import * as React from "react";
import {
  CustomerData,
  VehicleData,
  ProductData,
} from "@/app/(flash)/work-order/actions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Package,
  Wrench,
  DollarSign,
  Save,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FlashWorkOrderProps {
  customers: CustomerData[];
  vehicles: VehicleData[];
  products: ProductData[];
}

type TicketItem = ProductData & { quantity: number };

export function FlashWorkOrderInterface({
  customers,
  vehicles,
  products,
}: FlashWorkOrderProps) {
  const { toast } = useToast();
  const [selectedCustomerId, setSelectedCustomerId] = React.useState<
    string | null
  >(null);
  const [filteredVehicles, setFilteredVehicles] = React.useState<VehicleData[]>(
    []
  );
  const [searchTerm, setSearchTerm] = React.useState("");
  const [ticketItems, setTicketItems] = React.useState<TicketItem[]>([]);

  React.useEffect(() => {
    if (selectedCustomerId) {
      setFilteredVehicles(
        vehicles.filter((v) => String(v.cliente_id) === selectedCustomerId)
      );
    } else {
      setFilteredVehicles([]);
    }
  }, [selectedCustomerId, vehicles]);

  const filteredProducts = products.filter(
    (p) =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToTicket = (product: ProductData) => {
    setTicketItems((prev) => {
      const existingItem = prev.find((item) => item.id === product.id);
      if (existingItem) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, change: number) => {
    setTicketItems((prev) =>
      prev
        .map((item) => {
          if (item.id === productId) {
            const newQuantity = item.quantity + change;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
          }
          return item;
        })
        .filter((item): item is TicketItem => item !== null)
    );
  };

  const removeItem = (productId: number) => {
    setTicketItems((prev) => prev.filter((item) => item.id !== productId));
  };
  
  const subtotal = React.useMemo(() => ticketItems.reduce((acc, item) => acc + (item.precio_lista * item.quantity), 0), [ticketItems]);
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 h-[calc(100vh-10rem)]">
      {/* Columna Izquierda: Cliente y Vehículo */}
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle>1. Cliente y Vehículo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Cliente</Label>
            <Select onValueChange={setSelectedCustomerId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar cliente..." />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.razon_social}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Vehículo</Label>
            <Select disabled={!selectedCustomerId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar vehículo..." />
              </SelectTrigger>
              <SelectContent>
                {filteredVehicles.map((v) => (
                  <SelectItem key={v.id} value={String(v.id)}>
                    {v.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Columna Central: Búsqueda y Resultados */}
      <Card className="lg:col-span-4 flex flex-col">
        <CardHeader>
          <CardTitle>2. Agregar Conceptos</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar refacción o servicio..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <ScrollArea className="flex-grow border rounded-md">
            <div className="p-2">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                  onClick={() => addToTicket(product)}
                >
                  <div className="flex items-center gap-3">
                    {product.es_servicio ? (
                      <Wrench className="h-5 w-5 text-blue-500" />
                    ) : (
                      <Package className="h-5 w-5 text-orange-500" />
                    )}
                    <div>
                      <p className="font-medium">{product.nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        SKU: {product.sku}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      ${Number(product.precio_lista).toFixed(2)}
                    </p>
                    {!product.es_servicio && (
                      <p className="text-xs text-green-600">
                        Stock: {product.stock}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Columna Derecha: Ticket */}
      <Card className="lg:col-span-4 flex flex-col">
        <CardHeader>
          <CardTitle>3. Resumen de la Orden</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          <ScrollArea className="h-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Concepto</TableHead>
                  <TableHead className="w-28 text-center">Cant.</TableHead>
                  <TableHead className="w-24 text-right">Importe</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ticketItems.length > 0 ? (
                  ticketItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <p className="font-medium">{item.nombre}</p>
                        <p className="text-xs text-muted-foreground">
                          ${Number(item.precio_lista).toFixed(2)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        ${(item.precio_lista * item.quantity).toFixed(2)}
                      </TableCell>
                      <TableCell className="px-1">
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeItem(item.id)}>
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-48 text-center text-muted-foreground"
                    >
                      Agregue conceptos a la orden.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
        <CardFooter className="flex-col items-stretch space-y-3 border-t pt-4">
             <div className="flex justify-between text-sm"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
             <div className="flex justify-between text-sm"><span>IVA (16%):</span><span>${iva.toFixed(2)}</span></div>
             <Separator />
             <div className="flex justify-between font-bold text-lg"><span>TOTAL:</span><span>${total.toFixed(2)}</span></div>
            <Button size="lg" className="w-full text-lg py-6">
                <Save className="mr-2 h-5 w-5" /> Guardar Orden de Servicio
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
