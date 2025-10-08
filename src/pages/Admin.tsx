import { useState } from "react";
import {
  Users,
  Landmark,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty } from "@/components/empty";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export function AdminPage() {
  const { user, backendUser } = useAuth();
  const [usersPage, setUsersPage] = useState(1);
  const [farmsPage, setFarmsPage] = useState(1);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isFarmDialogOpen, setIsFarmDialogOpen] = useState(false);
  const [assignToFarm, setAssignToFarm] = useState(false);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [farmSearchQuery, setFarmSearchQuery] = useState("");
  const [isSearchingUser, setIsSearchingUser] = useState(false);

  const [userFormData, setUserFormData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "USER" as "USER" | "ADMIN",
  });

  const [farmFormData, setFarmFormData] = useState({
    name: "",
    totalArea: "",
    pastureArea: "",
    cropArea: "",
    reserveArea: "",
    valuePerHectare: "",
    userEmail: "",
  });

  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = trpc.user.getAll.useQuery({
    page: usersPage,
    limit: 10,
  });

  const {
    data: farmsData,
    isLoading: farmsLoading,
    refetch: refetchFarms,
  } = trpc.farm.getAll.useQuery({
    page: farmsPage,
    limit: 10,
  });

  const deleteUser = trpc.user.delete.useMutation({
    onSuccess: () => {
      toast.success("Usuário excluído com sucesso!");
      refetchUsers();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao excluir usuário");
    },
  });

  const deleteFarm = trpc.farm.delete.useMutation({
    onSuccess: () => {
      toast.success("Fazenda excluída com sucesso!");
      refetchFarms();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao excluir fazenda");
    },
  });

  const createUser = trpc.user.create.useMutation({
    onSuccess: async (data) => {
      // Se deve vincular a fazenda
      if (assignToFarm && selectedFarmId) {
        try {
          await assignUserToFarm.mutateAsync({
            userId: data.user.id,
            farmId: selectedFarmId,
          });
          toast.success("Usuário criado e vinculado à fazenda!");
        } catch (error) {
          toast.warning(
            "Usuário criado, mas erro ao vincular à fazenda"
          );
        }
      } else {
        toast.success("Usuário criado com sucesso!");
      }

      refetchUsers();
      refetchFarms();
      setIsUserDialogOpen(false);
      resetUserForm();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar usuário");
    },
  });

  const assignUserToFarm = trpc.user.assignToFarm.useMutation();

  const createFarm = trpc.farm.create.useMutation({
    onSuccess: () => {
      toast.success("Fazenda criada com sucesso!");
      refetchFarms();
      setIsFarmDialogOpen(false);
      resetFarmForm();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar fazenda");
    },
  });

  const users = usersData?.data || [];
  const usersPagination = usersData?.pagination;
  const farms = farmsData?.data || [];
  const farmsPagination = farmsData?.pagination;

  const resetUserForm = () => {
    setUserFormData({
      name: "",
      email: "",
      password: "",
      phoneNumber: "",
      role: "USER",
    });
    setAssignToFarm(false);
    setSelectedFarmId("");
    setFarmSearchQuery("");
  };

  const resetFarmForm = () => {
    setFarmFormData({
      name: "",
      totalArea: "",
      pastureArea: "",
      cropArea: "",
      reserveArea: "",
      valuePerHectare: "",
      userEmail: "",
    });
  };

  const handleCreateUser = () => {
    if (
      !userFormData.name ||
      !userFormData.email ||
      !userFormData.password ||
      !userFormData.phoneNumber
    ) {
      toast.error("Preencha todos os campos");
      return;
    }

    if (assignToFarm && !selectedFarmId) {
      toast.error("Selecione uma fazenda para vincular");
      return;
    }

    createUser.mutate(userFormData);
  };

  // Filtra fazendas para admin baseado na busca
  const filteredFarms = farmSearchQuery
    ? farms.filter((farm) =>
        farm.name.toLowerCase().includes(farmSearchQuery.toLowerCase())
      )
    : farms;

  // Fazendas do usuário logado (para user)
  const userFarms = backendUser?.farms || [];

  // Determina se deve mostrar checkbox de vincular fazenda
  const canAssignToFarm =
    (backendUser?.role === "ADMIN" && farms.length > 0) ||
    (backendUser?.role === "USER" && userFarms.length > 0);

  const utils = trpc.useContext();

  const handleCreateFarm = async () => {
    const totalArea = parseFloat(farmFormData.totalArea);
    const pastureArea = parseFloat(farmFormData.pastureArea);
    const cropArea = parseFloat(farmFormData.cropArea);
    const reserveArea = parseFloat(farmFormData.reserveArea);
    const valuePerHectare = parseFloat(farmFormData.valuePerHectare);

    if (
      !farmFormData.name ||
      !totalArea ||
      !pastureArea ||
      !cropArea ||
      !reserveArea ||
      !valuePerHectare
    ) {
      toast.error("Preencha todos os campos");
      return;
    }

    // Admin deve informar email do usuário
    if (backendUser?.role === "ADMIN" && !farmFormData.userEmail) {
      toast.error("Informe o email do usuário para vincular a fazenda");
      return;
    }

    const totalValue = totalArea * valuePerHectare;

    // Se for admin, busca o usuário pelo email
    if (backendUser?.role === "ADMIN") {
      try {
        setIsSearchingUser(true);

        // Busca usuário pelo email usando o utils do tRPC
        const usersList = await utils.user.getAll.fetch({ page: 1, limit: 100 });
        const targetUser = usersList?.data.find(
          (u) => u.email === farmFormData.userEmail
        );

        setIsSearchingUser(false);

        if (!targetUser) {
          toast.error("Usuário não encontrado com este email");
          return;
        }

        createFarm.mutate({
          name: farmFormData.name,
          totalArea,
          pastureArea,
          cropArea,
          reserveArea,
          valuePerHectare,
          totalValue,
          userId: targetUser.id,
        });
      } catch (error) {
        setIsSearchingUser(false);
        toast.error("Erro ao buscar usuário");
      }
    } else {
      // User cria fazenda para si mesmo
      createFarm.mutate({
        name: farmFormData.name,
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

  const handleDeleteUser = (userId: string) => {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
      deleteUser.mutate({ id: userId });
    }
  };

  const handleDeleteFarm = (farmId: string) => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Painel Administrativo
        </h2>
        <p className="text-muted-foreground">
          Gerencie usuários e fazendas do sistema.
        </p>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Usuários
          </TabsTrigger>
          <TabsTrigger value="farms">
            <Landmark className="h-4 w-4 mr-2" />
            Fazendas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Usuários do Sistema</CardTitle>
                  <CardDescription>
                    Gerencie os usuários que têm acesso ao sistema
                  </CardDescription>
                </div>
                <Dialog
                  open={isUserDialogOpen}
                  onOpenChange={setIsUserDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Novo Usuário
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Criar Novo Usuário</DialogTitle>
                      <DialogDescription>
                        Preencha os dados do novo usuário
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="userName">Nome Completo</Label>
                        <Input
                          id="userName"
                          value={userFormData.name}
                          onChange={(e) =>
                            setUserFormData({
                              ...userFormData,
                              name: e.target.value,
                            })
                          }
                          placeholder="João da Silva"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="userEmail">Email</Label>
                        <Input
                          id="userEmail"
                          type="email"
                          value={userFormData.email}
                          onChange={(e) =>
                            setUserFormData({
                              ...userFormData,
                              email: e.target.value,
                            })
                          }
                          placeholder="joao@example.com"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="userPassword">Senha</Label>
                        <Input
                          id="userPassword"
                          type="password"
                          value={userFormData.password}
                          onChange={(e) =>
                            setUserFormData({
                              ...userFormData,
                              password: e.target.value,
                            })
                          }
                          placeholder="Mínimo 6 caracteres"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="userPhone">Telefone</Label>
                        <Input
                          id="userPhone"
                          value={userFormData.phoneNumber}
                          onChange={(e) =>
                            setUserFormData({
                              ...userFormData,
                              phoneNumber: e.target.value,
                            })
                          }
                          placeholder="+5511999999999"
                        />
                      </div>
                      {backendUser?.role === "ADMIN" && (
                        <div className="grid gap-2">
                          <Label htmlFor="userRole">Função</Label>
                          <Select
                            value={userFormData.role}
                            onValueChange={(value: "USER" | "ADMIN") =>
                              setUserFormData({ ...userFormData, role: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="USER">Usuário</SelectItem>
                              <SelectItem value="ADMIN">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {canAssignToFarm && (
                        <>
                          <div className="flex items-center space-x-2 pt-2">
                            <Checkbox
                              id="assignToFarm"
                              checked={assignToFarm}
                              onCheckedChange={(checked) =>
                                setAssignToFarm(checked as boolean)
                              }
                            />
                            <Label
                              htmlFor="assignToFarm"
                              className="text-sm font-normal cursor-pointer"
                            >
                              Vincular a uma fazenda
                            </Label>
                          </div>

                          {assignToFarm && (
                            <div className="grid gap-2">
                              <Label>
                                {backendUser?.role === "ADMIN"
                                  ? "Buscar Fazenda"
                                  : "Selecionar Fazenda"}
                              </Label>

                              {backendUser?.role === "ADMIN" ? (
                                <>
                                  <Input
                                    placeholder="Digite o nome da fazenda..."
                                    value={farmSearchQuery}
                                    onChange={(e) =>
                                      setFarmSearchQuery(e.target.value)
                                    }
                                  />
                                  {farmSearchQuery && (
                                    <Select
                                      value={selectedFarmId}
                                      onValueChange={setSelectedFarmId}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Selecione uma fazenda" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {filteredFarms.length > 0 ? (
                                          filteredFarms.map((farm) => (
                                            <SelectItem
                                              key={farm.id}
                                              value={farm.id}
                                            >
                                              {farm.name}
                                            </SelectItem>
                                          ))
                                        ) : (
                                          <div className="p-2 text-sm text-muted-foreground">
                                            Nenhuma fazenda encontrada
                                          </div>
                                        )}
                                      </SelectContent>
                                    </Select>
                                  )}
                                </>
                              ) : (
                                <Select
                                  value={selectedFarmId}
                                  onValueChange={setSelectedFarmId}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma fazenda" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {userFarms.map((farm) => (
                                      <SelectItem key={farm.id} value={farm.id}>
                                        {farm.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsUserDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleCreateUser}
                        disabled={createUser.isPending}
                      >
                        {createUser.isPending ? "Criando..." : "Criar Usuário"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">
                    Carregando usuários...
                  </p>
                </div>
              ) : !users || users.length === 0 ? (
                <Empty
                  title="Nenhum usuário encontrado"
                  message="Não há usuários cadastrados no sistema"
                />
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead>Função</TableHead>
                        <TableHead>Fazendas</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">
                            {user.name || "Sem nome"}
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phoneNumber}</TableCell>
                          <TableCell>
                            <span
                              className={
                                user.role === "ADMIN"
                                  ? "text-primary font-semibold"
                                  : ""
                              }
                            >
                              {user.role === "ADMIN" ? "Admin" : "Usuário"}
                            </span>
                          </TableCell>
                          <TableCell>
                            {user.farms && user.farms.length > 0 ? (
                              <span className="text-sm text-muted-foreground">
                                {user.farms.map((f) => f.name).join(", ")}
                              </span>
                            ) : (
                              <span className="text-sm text-muted-foreground italic">
                                Nenhuma
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={deleteUser.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {usersPagination && usersPagination.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                      <div className="text-sm text-muted-foreground">
                        Mostrando {users.length} de {usersPagination.total}{" "}
                        usuários
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setUsersPage((p) => Math.max(1, p - 1))
                          }
                          disabled={usersPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm">
                          Página {usersPagination.page} de{" "}
                          {usersPagination.totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setUsersPage((p) =>
                              Math.min(usersPagination.totalPages, p + 1)
                            )
                          }
                          disabled={usersPage === usersPagination.totalPages}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="farms" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Fazendas Cadastradas</CardTitle>
                  <CardDescription>
                    Gerencie as fazendas do sistema
                  </CardDescription>
                </div>
                <Dialog
                  open={isFarmDialogOpen}
                  onOpenChange={setIsFarmDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nova Fazenda
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Criar Nova Fazenda</DialogTitle>
                      <DialogDescription>
                        Preencha os dados da fazenda
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      {backendUser?.role === "ADMIN" && (
                        <div className="grid gap-2">
                          <Label htmlFor="farmUserEmail">
                            Email do Usuário
                          </Label>
                          <Input
                            id="farmUserEmail"
                            type="email"
                            value={farmFormData.userEmail}
                            onChange={(e) =>
                              setFarmFormData({
                                ...farmFormData,
                                userEmail: e.target.value,
                              })
                            }
                            placeholder="usuario@example.com"
                          />
                          <p className="text-xs text-muted-foreground">
                            Informe o email do usuário que será proprietário
                            desta fazenda
                          </p>
                        </div>
                      )}

                      <div className="grid gap-2">
                        <Label htmlFor="farmName">Nome</Label>
                        <Input
                          id="farmName"
                          value={farmFormData.name}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              name: e.target.value,
                            })
                          }
                          placeholder="Nome da fazenda"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="farmTotalArea">
                          Área Total (hectares)
                        </Label>
                        <Input
                          id="farmTotalArea"
                          type="number"
                          step="0.01"
                          value={farmFormData.totalArea}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              totalArea: e.target.value,
                            })
                          }
                          placeholder="500.00"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="farmPastureArea">
                          Área de Pastagem (hectares)
                        </Label>
                        <Input
                          id="farmPastureArea"
                          type="number"
                          step="0.01"
                          value={farmFormData.pastureArea}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              pastureArea: e.target.value,
                            })
                          }
                          placeholder="300.00"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="farmCropArea">
                          Área de Cultivo (hectares)
                        </Label>
                        <Input
                          id="farmCropArea"
                          type="number"
                          step="0.01"
                          value={farmFormData.cropArea}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              cropArea: e.target.value,
                            })
                          }
                          placeholder="150.00"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="farmReserveArea">
                          Área de Reserva (hectares)
                        </Label>
                        <Input
                          id="farmReserveArea"
                          type="number"
                          step="0.01"
                          value={farmFormData.reserveArea}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              reserveArea: e.target.value,
                            })
                          }
                          placeholder="50.00"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="farmValuePerHectare">
                          Valor por Hectare (R$)
                        </Label>
                        <Input
                          id="farmValuePerHectare"
                          type="number"
                          step="0.01"
                          value={farmFormData.valuePerHectare}
                          onChange={(e) =>
                            setFarmFormData({
                              ...farmFormData,
                              valuePerHectare: e.target.value,
                            })
                          }
                          placeholder="50000.00"
                        />
                      </div>
                      {farmFormData.totalArea &&
                        farmFormData.valuePerHectare && (
                          <div className="p-3 bg-muted rounded-md">
                            <p className="text-sm text-muted-foreground">
                              Valor Total Estimado
                            </p>
                            <p className="text-lg font-bold">
                              {formatCurrency(
                                parseFloat(farmFormData.totalArea) *
                                  parseFloat(farmFormData.valuePerHectare)
                              )}
                            </p>
                          </div>
                        )}
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsFarmDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleCreateFarm}
                        disabled={createFarm.isPending || isSearchingUser}
                      >
                        {createFarm.isPending || isSearchingUser
                          ? "Criando..."
                          : "Criar Fazenda"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {farmsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">
                    Carregando fazendas...
                  </p>
                </div>
              ) : !farms || farms.length === 0 ? (
                <Empty
                  title="Nenhuma fazenda encontrada"
                  message="Não há fazendas cadastradas no sistema"
                />
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Proprietário</TableHead>
                        <TableHead>Área Total</TableHead>
                        <TableHead>Valor Total</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {farms.map((farm) => (
                        <TableRow key={farm.id}>
                          <TableCell className="font-medium">
                            {farm.name}
                          </TableCell>
                          <TableCell>
                            {farm.user?.name || farm.user?.email || "N/A"}
                          </TableCell>
                          <TableCell>
                            {Number(farm.totalArea).toFixed(2)} ha
                          </TableCell>
                          <TableCell>
                            {formatCurrency(Number(farm.totalValue))}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteFarm(farm.id)}
                              disabled={deleteFarm.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {farmsPagination && farmsPagination.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                      <div className="text-sm text-muted-foreground">
                        Mostrando {farms.length} de {farmsPagination.total}{" "}
                        fazendas
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setFarmsPage((p) => Math.max(1, p - 1))
                          }
                          disabled={farmsPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm">
                          Página {farmsPagination.page} de{" "}
                          {farmsPagination.totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setFarmsPage((p) =>
                              Math.min(farmsPagination.totalPages, p + 1)
                            )
                          }
                          disabled={farmsPage === farmsPagination.totalPages}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
