import { useState } from "react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty } from "@/components/empty";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export function FarmsPage() {
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    totalArea: "",
    pastureArea: "",
    cropArea: "",
    reserveArea: "",
    valuePerHectare: "",
  });

  const { data: farmsData, isLoading, refetch } = trpc.farm.getAll.useQuery({
    page,
    limit: 9,
  });

  const farms = farmsData?.data || [];
  const pagination = farmsData?.pagination;
  const createFarm = trpc.farm.create.useMutation({
    onSuccess: () => {
      toast.success("Fazenda criada com sucesso!");
      refetch();
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar fazenda");
    },
  });

  const updateFarm = trpc.farm.update.useMutation({
    onSuccess: () => {
      toast.success("Fazenda atualizada com sucesso!");
      refetch();
      setIsDialogOpen(false);
      setEditingFarm(null);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar fazenda");
    },
  });

  const deleteFarm = trpc.farm.delete.useMutation({
    onSuccess: () => {
      toast.success("Fazenda excluída com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao excluir fazenda");
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      totalArea: "",
      pastureArea: "",
      cropArea: "",
      reserveArea: "",
      valuePerHectare: "",
    });
  };

  const handleCreateFarm = () => {
    const totalArea = parseFloat(formData.totalArea);
    const pastureArea = parseFloat(formData.pastureArea);
    const cropArea = parseFloat(formData.cropArea);
    const reserveArea = parseFloat(formData.reserveArea);
    const valuePerHectare = parseFloat(formData.valuePerHectare);

    if (!formData.name || !totalArea || !pastureArea || !cropArea || !reserveArea || !valuePerHectare) {
      toast.error("Preencha todos os campos");
      return;
    }

    const totalValue = totalArea * valuePerHectare;

    if (editingFarm) {
      updateFarm.mutate({
        id: editingFarm,
        data: {
          name: formData.name,
          totalArea,
          pastureArea,
          cropArea,
          reserveArea,
          valuePerHectare,
          totalValue,
        },
      });
    } else {
      createFarm.mutate({
        name: formData.name,
        totalArea,
        pastureArea,
        cropArea,
        reserveArea,
        valuePerHectare,
        totalValue,
        userId: user?.uid || "",
      });
    }
  };

  const handleEdit = (farm: any) => {
    setEditingFarm(farm.id);
    setFormData({
      name: farm.name,
      totalArea: farm.totalArea.toString(),
      pastureArea: farm.pastureArea.toString(),
      cropArea: farm.cropArea.toString(),
      reserveArea: farm.reserveArea.toString(),
      valuePerHectare: farm.valuePerHectare.toString(),
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (farmId: string) => {
    if (confirm("Tem certeza que deseja excluir esta fazenda?")) {
      deleteFarm.mutate({ id: farmId });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Carregando fazendas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Fazendas</h2>
          <p className="text-muted-foreground">
            Gerencie as fazendas cadastradas no sistema
          </p>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingFarm(null);
              resetForm();
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Fazenda
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingFarm ? "Editar Fazenda" : "Criar Nova Fazenda"}
              </DialogTitle>
              <DialogDescription>
                Preencha os dados da fazenda
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Nome da fazenda"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalArea">Área Total (hectares)</Label>
                <Input
                  id="totalArea"
                  type="number"
                  step="0.01"
                  value={formData.totalArea}
                  onChange={(e) =>
                    setFormData({ ...formData, totalArea: e.target.value })
                  }
                  placeholder="500.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pastureArea">Área de Pastagem (hectares)</Label>
                <Input
                  id="pastureArea"
                  type="number"
                  step="0.01"
                  value={formData.pastureArea}
                  onChange={(e) =>
                    setFormData({ ...formData, pastureArea: e.target.value })
                  }
                  placeholder="300.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cropArea">Área de Cultivo (hectares)</Label>
                <Input
                  id="cropArea"
                  type="number"
                  step="0.01"
                  value={formData.cropArea}
                  onChange={(e) =>
                    setFormData({ ...formData, cropArea: e.target.value })
                  }
                  placeholder="150.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reserveArea">Área de Reserva (hectares)</Label>
                <Input
                  id="reserveArea"
                  type="number"
                  step="0.01"
                  value={formData.reserveArea}
                  onChange={(e) =>
                    setFormData({ ...formData, reserveArea: e.target.value })
                  }
                  placeholder="50.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="valuePerHectare">Valor por Hectare (R$)</Label>
                <Input
                  id="valuePerHectare"
                  type="number"
                  step="0.01"
                  value={formData.valuePerHectare}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      valuePerHectare: e.target.value,
                    })
                  }
                  placeholder="50000.00"
                />
              </div>
              {formData.totalArea && formData.valuePerHectare && (
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    Valor Total Estimado
                  </p>
                  <p className="text-lg font-bold">
                    {formatCurrency(
                      parseFloat(formData.totalArea) *
                        parseFloat(formData.valuePerHectare)
                    )}
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setEditingFarm(null);
                  resetForm();
                }}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                onClick={handleCreateFarm}
                disabled={createFarm.isPending || updateFarm.isPending}
              >
                {createFarm.isPending || updateFarm.isPending
                  ? "Salvando..."
                  : editingFarm
                    ? "Atualizar"
                    : "Criar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {!farms || farms.length === 0 ? (
        <Empty
          title="Nenhuma fazenda cadastrada"
          message="Comece adicionando sua primeira fazenda para gerenciar seus dados pecuários"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {farms.map((farm) => (
              <Card key={farm.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Landmark className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg">{farm.name}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Área Total</p>
                      <p className="font-semibold">
                        {Number(farm.totalArea).toFixed(2)} ha
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Pastagem</p>
                      <p className="font-semibold">
                        {Number(farm.pastureArea).toFixed(2)} ha
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cultivo</p>
                      <p className="font-semibold">
                        {Number(farm.cropArea).toFixed(2)} ha
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Reserva</p>
                      <p className="font-semibold">
                        {Number(farm.reserveArea).toFixed(2)} ha
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-1">
                      Valor Total
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(Number(farm.totalValue))}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(Number(farm.valuePerHectare))}/ha
                    </p>
                  </div>
                  <div className="pt-2 flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      size="sm"
                      onClick={() => handleEdit(farm)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      size="sm"
                      onClick={() => handleDelete(farm.id)}
                      disabled={deleteFarm.isPending}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Excluir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                Página {pagination.page} de {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
              >
                Próxima
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
