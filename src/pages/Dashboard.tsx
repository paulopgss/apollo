import { DollarSign, PieChart, FileArchive } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExpenseChart } from "@/components/expense-chart";
import { ExpenseTypeChart } from "@/components/expense-type-chart";
import { Empty } from "@/components/empty";
import { trpc } from "@/lib/trpc";

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } =
    trpc.dashboard.getStats.useQuery();
  const { data: expensesByMonth, isLoading: monthLoading } =
    trpc.dashboard.getExpensesByMonth.useQuery();
  const { data: expensesByType, isLoading: typeLoading } =
    trpc.dashboard.getExpensesByType.useQuery();
  const { data: recentTransactions, isLoading: transactionsLoading } =
    trpc.dashboard.getRecentTransactions.useQuery();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const isLoading =
    statsLoading || monthLoading || typeLoading || transactionsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Carregando dados...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Gastos no Mês
            </CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats?.totalExpenses ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(stats?.expensesGrowth ?? 0) > 0 ? "+" : ""}
              {stats?.expensesGrowth ?? 0}% em relação ao mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Mortalidade do Gado
            </CardTitle>
            <PieChart className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.mortalityRate ?? 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Taxa de mortalidade atual
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Animais
            </CardTitle>
            <FileArchive className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalAnimals ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              Total de cabeças de gado
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Gastos por Mês</CardTitle>
            <CardDescription>Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseChart data={expensesByMonth ?? []} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Tipos de Gastos</CardTitle>
            <CardDescription>Distribuição por categoria</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseTypeChart data={expensesByType ?? {}} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos Lançamentos</CardTitle>
          <CardDescription>Transações recentes</CardDescription>
        </CardHeader>
        <CardContent>
          {!recentTransactions || recentTransactions.length === 0 ? (
            <Empty
              title="Nenhuma transação encontrada"
              message="Não há lançamentos recentes para exibir no momento"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Responsável</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.map((transaction, index) => (
                  <TableRow key={index}>
                    <TableCell>{transaction.date}</TableCell>
                    <TableCell>{transaction.type}</TableCell>
                    <TableCell>{formatCurrency(transaction.value)}</TableCell>
                    <TableCell>{transaction.responsible}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
